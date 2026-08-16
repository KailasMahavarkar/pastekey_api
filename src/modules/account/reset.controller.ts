import type { Request, Response } from "express";
import UserModel from "./user.model";
import { validateReset } from "./account.schemas";
import { hashPassword } from "./password";
import { randomToken } from "./token.util";
import { sendPasswordResetMail } from "../../mail/senders";
import env from "../../config/env";
import { devOnly } from "../../core/mode";
import {
	showAjvErrors,
	showError,
	toError,
} from "../../core/response";

const resetPassword = async (
	req: Request,
	res: Response
): Promise<Response> => {
	const body: unknown = req.body;

	if (!validateReset(body)) {
		return res.status(400).send({
			msg: "invalid schema",
			status: "failed",
			errors: showAjvErrors(validateReset.errors),
		});
	}

	if (body.token && body.password) {
		try {
			const user = await UserModel.findOne({
				resetToken: body.token,
			});

			if (!user) {
				return res.status(400).send({
					msg: "invalid token",
					status: "failed",
				});
			}

			user.password = hashPassword(
				body.password,
				req.context.options.encrypt
			);
			user.resetToken = undefined;
			await user.save();

			return res.status(200).send({
				msg: "password updated",
				status: "success",
			});
		} catch (error) {
			return res.status(500).send({
				msg: "error updating password",
				status: "exited",
				error: showError(toError(error)),
			});
		}
	}

	if (!body.email) {
		return res.status(400).send({
			msg: "email is required",
			status: "failed",
		});
	}

	const resetToken = randomToken();

	try {
		const user = await UserModel.findOne({ email: body.email });

		if (!user) {
			return res.status(400).send({
				msg: "email does not exists in database",
				status: "failed",
			});
		}

		user.resetToken = resetToken;
		await user.save();

		if (env.emailMode === "prod") {
			await sendPasswordResetMail(resetToken, body.email, user.username);
		}

		return res.status(200).send({
			msg: "Verification mail sent",
			status: "success",
			dev: devOnly({
				token: resetToken,
			}),
		});
	} catch (error) {
		return res.status(500).send({
			msg: "error resetting password",
			status: "exited",
			error: showError(toError(error)),
		});
	}
};

export default resetPassword;
