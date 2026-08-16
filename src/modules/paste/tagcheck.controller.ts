import type { Request, Response } from "express";
import PasteModel from "./paste.model";

const MAX_TAG_LENGTH = 20;

const tagCheck = async (req: Request, res: Response): Promise<Response> => {
	const tag = req.query.tag;

	if (!tag || typeof tag !== "string") {
		return res.status(400).send({
			msg: "tag is required",
			status: "failed",
		});
	}

	if (tag.length > MAX_TAG_LENGTH) {
		return res.status(400).send({
			msg: "tag is too long",
			status: "failed",
		});
	}

	try {
		const exists = await PasteModel.exists({ _id: tag });

		if (!exists) {
			return res.status(200).send({
				msg: "tag is available",
				available: true,
			});
		}
		return res.status(200).send({
			msg: "tag is not available",
			available: false,
		});
	} catch (error) {
		return res.status(500).send({
			msg: "internal server error",
			status: "failed",
		});
	}
};

export default tagCheck;
