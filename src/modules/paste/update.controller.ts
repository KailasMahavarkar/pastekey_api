import type { Request, Response } from "express";
import PasteModel from "./paste.model";
import { validateUpdatePaste, type UpdatePasteProps } from "./paste.schemas";
import {
	DEFAULT_READ_PASSWORD,
	MAX_PASTE_DATA_BYTES,
	dataSizeBytes,
	encryptPasteData,
	rotateViewSeed,
} from "./paste.service";
import { sha512Hex } from "../../core/crypto";
import { showAjvErrors } from "../../core/response";

const updatePaste = async (req: Request, res: Response): Promise<Response> => {
	const body: unknown = req.body;

	if (!validateUpdatePaste(body)) {
		return res.status(400).send({
			msg: "invalid schema",
			errors: showAjvErrors(validateUpdatePaste.errors),
		});
	}

	const tag = body.tag;
	const updateProps: UpdatePasteProps = body.updateProps ?? {};
	const updateData = updateProps.data;

	if (updateData && dataSizeBytes(updateData) > MAX_PASTE_DATA_BYTES) {
		return res.status(400).send({
			message: "Request body too large",
			status: "error",
		});
	}

	try {
		const paste = await PasteModel.findOne({
			_id: tag,
			status: { $in: ["active", "inactive"] },
		});

		if (!paste) {
			return res.status(400).send({
				msg: "paste does not exist to update",
			});
		}

		if (req.context.testKeyValid) {
			if (body.eseed !== paste.eseed) {
				return res.status(400).send({
					msg: "eseed does not match",
				});
			}

			const password = body.password || DEFAULT_READ_PASSWORD;
			const passwordHash = sha512Hex(password);
			const rotated = rotateViewSeed(password);

			if (updateData) {
				paste.data = encryptPasteData(updateData, passwordHash);
				paste.size = dataSizeBytes(updateData) / 1024;
			}

			paste.title = updateProps.title || paste.title;
			paste.vseed = rotated.vseed;
			paste.vct = rotated.vct;
			paste.language = updateProps.language ?? paste.language;

			await paste.save();

			return res.status(200).send({
				msg: "paste updated",
			});
		}

		if (!(body.eseed && updateProps.vseed && updateProps.vct)) {
			return res.status(400).send({
				msg: "eseed, vseed and vct are required",
			});
		}

		if (paste.eseed !== body.eseed) {
			return res.status(400).send({
				msg: "invalid eseed",
			});
		}

		paste.title = updateProps.title || paste.title;
		paste.category = updateProps.category ?? paste.category;

		if (paste.status === "active" && updateProps.status === "inactive") {
			paste.status = "inactive";
		} else if (
			paste.status === "inactive" &&
			updateProps.status === "active"
		) {
			paste.status = "active";
		}

		if (updateData) {
			paste.data = updateData;
		}

		paste.adType = updateProps.adType ?? "medium";
		paste.vct = updateProps.vct;
		paste.vseed = updateProps.vseed;
		paste.language = updateProps.language ?? paste.language;

		await paste.save();

		return res.status(200).send({
			msg: "paste updated",
		});
	} catch (error) {
		return res.status(500).send({
			msg: "error updating paste",
			status: "failed",
		});
	}
};

export default updatePaste;
