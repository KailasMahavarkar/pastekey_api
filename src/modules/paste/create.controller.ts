import type { Request, Response } from "express";
import mongoose from "mongoose";
import base62 from "base62";
import qqid from "qqid";
import PasteModel, { type PasteProps } from "./paste.model";
import CounterModel from "./counter.model";
import { validateCreatePaste, type CreatePasteBody } from "./paste.schemas";
import {
	DEFAULT_MASTERKEY,
	DEFAULT_READ_PASSWORD,
	dataSizeKb,
	encryptPasteData,
	generateServerSeeds,
} from "./paste.service";
import { sha512Hex } from "../../core/crypto";
import { showAjvErrors } from "../../core/response";
import {
	DEFAULT_EXPIRY,
	expiryTimestamp,
	isExpirySpan,
} from "../../core/time";

const buildBasePaste = (
	body: CreatePasteBody,
	owner: string,
	now: number
): Omit<PasteProps, "data" | "size" | "eseed" | "vseed" | "ect" | "vct"> => {
	const expiry = isExpirySpan(body.expiry) ? body.expiry : DEFAULT_EXPIRY;
	return {
		_id: body.tag || qqid(),
		title: body.title ?? "Untitled",
		privacy: body.privacy ?? "public",
		owner,
		category: "general",
		maxViews: body.maxViews ?? 1000000000,
		note: body.note || "add note",
		adType: "medium",
		expiry,
		status: "active",
		paidViews: 0,
		uniqueViews: 0,
		totalViews: 0,
		paidEarnings: 0,
		unpaidEarnings: 0,
		reportedCount: 0,
		language: body.tools?.language ?? "text",
		createdAt: now,
		expireAt: expiryTimestamp(expiry, now),
		updateAt: now,
		burnByUnique: body.options?.burnByUnique ?? true,
		version: 1,
	};
};

const createPaste = async (req: Request, res: Response): Promise<Response> => {
	const body: unknown = req.body;

	if (!validateCreatePaste(body)) {
		return res.status(400).send({
			msg: "invalid schema",
			errors: showAjvErrors(validateCreatePaste.errors),
		});
	}

	const now = Date.now();
	const session = await mongoose.startSession();

	try {
		const basePaste = buildBasePaste(body, req.context.owner, now);

		const tagExists = await PasteModel.exists({ _id: basePaste._id });
		if (tagExists) {
			return res.status(400).send({
				msg: `Tag (${body.tag}) already in use`,
				status: "failed",
			});
		}

		const data = body.data ?? [];
		let newPaste;

		if (req.context.testKeyValid) {
			const seeds = generateServerSeeds(
				body.password || DEFAULT_READ_PASSWORD,
				body.masterkey || DEFAULT_MASTERKEY
			);

			const isPublic = body.privacy === "public";
			const passwordHash = sha512Hex(
				body.password || DEFAULT_READ_PASSWORD
			);

			newPaste = new PasteModel({
				...basePaste,
				data:
					body.privacy === "private"
						? encryptPasteData(data, passwordHash)
						: data,
				size: dataSizeKb(data),
				eseed: isPublic ? "" : seeds.eseed,
				vseed: isPublic ? "" : seeds.vseed,
				ect: isPublic ? "" : seeds.ect,
				vct: isPublic ? "" : seeds.vct,
			});
		} else {
			newPaste = new PasteModel({
				...basePaste,
				data,
				size: dataSizeKb(data),
				eseed: body.eseed ?? "",
				vseed: body.vseed ?? "",
				ect: body.ect ?? "",
				vct: body.vct ?? "",
			});
		}

		await session.withTransaction(async () => {
			if (!body.tag) {
				const counterDoc = await CounterModel.findOneAndUpdate(
					{ service: "paste" },
					{ $inc: { counter: 1 } },
					{ new: true, upsert: true, session }
				);

				const autoTag = base62.encode(counterDoc.counter);
				const autoTagExists = await PasteModel.exists({
					_id: autoTag,
				}).session(session);

				newPaste._id = autoTagExists ? qqid() : autoTag;
			}

			await newPaste.save({ session });
		});
		await session.endSession();

		return res.status(200).send({
			msg: "Paste created successfully",
			status: "success",
			data: {
				tag: newPaste._id,
			},
		});
	} catch (error) {
		await session.endSession();
		return res.status(500).send({
			msg: "error saving paste",
			status: "failed",
		});
	}
};

export default createPaste;
