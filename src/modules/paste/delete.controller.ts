import type { Request, Response } from "express";
import PasteModel from "./paste.model";
import { validateDeletePaste } from "./paste.schemas";
import { decryptAes, sha512Hex } from "../../core/crypto";
import { showAjvErrors } from "../../core/response";

const deletePaste = async (req: Request, res: Response): Promise<Response> => {
	const body: unknown = req.body;

	if (!validateDeletePaste(body)) {
		return res.status(400).send({
			msg: "invalid schema",
			errors: showAjvErrors(validateDeletePaste.errors),
		});
	}

	const tag = body.tag;

	try {
		const paste = await PasteModel.findOne(
			{
				_id: tag,
				status: { $in: ["active", "inactive"] },
			},
			{
				eseed: 1,
				ect: 1,
			}
		).lean();

		if (!paste) {
			return res.status(400).send({
				msg: "no active or inactive paste found",
			});
		}

		if (req.context.testKeyValid) {
			const masterkeyHash = sha512Hex(body.masterkey || "");
			const decryptedEseed = decryptAes(paste.ect || "", masterkeyHash);

			if (!paste.eseed || decryptedEseed !== paste.eseed) {
				return res.status(400).send({
					msg: "incorrect masterkey",
				});
			}
		} else if (!paste.eseed || body.eseed !== paste.eseed) {
			return res.status(400).send({
				msg: "incorrect eseed",
			});
		}

		const deleteResult = await PasteModel.deleteOne({ _id: tag });

		if (deleteResult.deletedCount === 0) {
			return res.status(400).send({
				msg: "no active or inactive paste found",
			});
		}

		return res.status(200).send({
			msg: "paste deleted",
		});
	} catch (error) {
		return res.status(500).send({
			msg: "error deleting paste",
			status: "failed",
		});
	}
};

export default deletePaste;
