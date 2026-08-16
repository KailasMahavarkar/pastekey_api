import PasteModel from "@/models/paste.model";
import { validatePasteDelete } from "./default";
import { decryptAES, hash512 } from "@/encryption";
import { showAJVErrors } from "@/helper";

const PasteDelete = async (req, res) => {
	const body: any = req.body;
	const tag = body.tag;

	// validate delete schema
	try {
		const valid = validatePasteDelete(body);
		if (!valid) {
			return res.status(400).send({
				msg: "invalid schema",
				errors: showAJVErrors(validatePasteDelete.errors),
			});
		}
	} catch (err) {
		return res.status(400).send({
			msg: "invalid schema",
		});
	}

	if (typeof tag !== "string") {
		return res.status(400).send({
			msg: "invalid tag",
		});
	}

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
		);

		if (!paste) {
			return res.status(400).send({
				msg: "no active or inactive paste found",
			});
		}

		// paste can be deleted in 2 ways
		// 1. client side: eseed must match the stored eseed
		// 2. server side: masterkey must decrypt ect back to the stored eseed
		if (req.locals.checks.testkey) {
			const masterkeyHash = hash512(body.masterkey || "");
			const decryptedEseed = decryptAES(paste.ect || "", masterkeyHash);

			if (!paste.eseed || decryptedEseed !== paste.eseed) {
				return res.status(400).send({
					msg: "incorrect masterkey",
				});
			}
		} else {
			if (!paste.eseed || body.eseed !== paste.eseed) {
				return res.status(400).send({
					msg: "incorrect eseed",
				});
			}
		}

		const deleteResult = await PasteModel.deleteOne({
			_id: tag,
		});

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

export default PasteDelete;
