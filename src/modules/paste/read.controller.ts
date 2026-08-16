import type { Request, Response } from "express";
import PasteModel, { type PasteProps } from "./paste.model";
import { decryptAes, sha512Hex } from "../../core/crypto";
import { devOnly } from "../../core/mode";

const bodyField = (body: unknown, key: string): unknown => {
	if (typeof body === "object" && body !== null && key in body) {
		return (body as Record<string, unknown>)[key];
	}
	return undefined;
};

const stripSeeds = (
	paste: PasteProps
): Omit<PasteProps, "eseed" | "vseed"> => {
	const { eseed, vseed, ...rest } = paste;
	return rest;
};

const readPaste = async (req: Request, res: Response): Promise<Response> => {
	const tag = bodyField(req.body, "tag") ?? req.query.tag;
	const password = bodyField(req.body, "password") ?? req.query.password;

	try {
		if (!tag || typeof tag !== "string") {
			return res.status(400).send({
				msg: "Bad Request",
				status: "failed",
			});
		}

		if (password !== undefined && typeof password !== "string") {
			return res.status(400).send({
				msg: "Bad Request",
				status: "failed",
			});
		}

		const paste = await PasteModel.findOne({
			_id: tag,
			status: "active",
		}).lean();

		if (!paste) {
			return res.status(404).send({
				msg: "Not Found",
				status: "failed",
			});
		}

		if (paste.totalViews >= paste.maxViews) {
			return res.status(403).send({
				msg: "Max views reached",
				status: "failed",
			});
		}

		if (paste.expireAt < Date.now()) {
			return res.status(403).send({
				msg: "Paste expired",
				status: "failed",
			});
		}

		const devInfo = devOnly({
			vseed: paste.vseed,
			eseed: paste.eseed,
		});

		const sendPaste = async (): Promise<Response> => {
			await PasteModel.updateOne(
				{ _id: tag },
				{ $inc: { totalViews: 1 } }
			);
			return res.status(200).send({
				msg: "paste found",
				status: "success",
				data: stripSeeds(paste),
				dev: devInfo,
			});
		};

		if (paste.privacy === "public") {
			return await sendPaste();
		}

		if (password) {
			const passwordHash = sha512Hex(password);
			const decryptedVseed = decryptAes(paste.vct, passwordHash);
			if (decryptedVseed === paste.vseed) {
				return await sendPaste();
			}
		}

		const vseed = req.query.vseed;
		if (vseed && typeof vseed === "string" && !password) {
			if (paste.vseed === vseed) {
				return await sendPaste();
			}
		}

		return res.status(403).send({
			msg: "paste found but not authorized",
			status: "failed",
			meta: {
				_id: paste._id,
				title: paste.title,
				privacy: paste.privacy,
				owner: paste.owner,
				category: paste.category,
				ect: paste.ect,
				vct: paste.vct,
				language: paste.language,
				maxViews: paste.maxViews,
				totalViews: paste.totalViews,
				expireAt: paste.expireAt,
			},
			dev: devInfo,
		});
	} catch (error) {
		return res.status(500).send({
			msg: "Internal Server Error",
			status: "failed",
		});
	}
};

export default readPaste;
