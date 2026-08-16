import type { Request, Response } from "express";
import UserModel from "./user.model";
import TempUserModel from "./temp-user.model";
import { validateRegister } from "./account.schemas";
import { hashPassword } from "./password";
import { randomToken } from "./token.util";
import { sendVerificationMail } from "../../mail/senders";
import env from "../../config/env";
import { devOnly } from "../../core/mode";
import { showAjvErrors, showError, toError } from "../../core/response";

const MAIL_OTP_EXPIRY_IN_MINS = 5;
const USER_BAN_TIME_IN_MINS = 20;
const MAX_REGISTRATION_ATTEMPTS = 3;

const minutes = (count: number): number => count * 60 * 1000;

const register = async (req: Request, res: Response): Promise<Response> => {
	const body: unknown = req.body;

	if (!validateRegister(body)) {
		return res.status(400).send({
			msg: "invalid schema",
			status: "failed",
			errors: showAjvErrors(validateRegister.errors),
		});
	}

	const { username, email } = body;
	const password = hashPassword(body.password, req.context.options.encrypt);

	try {
		const usernameTaken = await UserModel.exists({ username });
		if (usernameTaken) {
			return res.status(400).send({
				status: "failed",
				msg: "Username already exists",
			});
		}

		const emailTaken = await UserModel.exists({ email });
		if (emailTaken) {
			return res.status(400).send({
				msg: "Email is linked with another username",
				status: "failed",
			});
		}

		const token = randomToken();
		const tempUser = await TempUserModel.findOne({ email });

		if (!tempUser) {
			await new TempUserModel({
				email,
				username,
				password,
				token,
				attempts: 1,
				createTS: Date.now(),
				expireTS: Date.now() + minutes(MAIL_OTP_EXPIRY_IN_MINS),
			}).save();
		} else if (tempUser.status === "banned") {
			if (Date.now() < tempUser.expireTS) {
				return res.status(400).send({
					msg: `Request exceeded, registration paused for ${USER_BAN_TIME_IN_MINS} minutes`,
					status: "failed",
					data: {
						timeLeftInSeconds: Math.floor(
							(tempUser.expireTS - Date.now()) / 1000
						),
					},
					dev: devOnly({
						token: tempUser.token,
					}),
				});
			}
			tempUser.status = "pending";
			tempUser.attempts = 1;
			tempUser.token = token;
			tempUser.expireTS =
				Date.now() + minutes(MAIL_OTP_EXPIRY_IN_MINS);
			await tempUser.save();
		} else if (tempUser.status === "pending") {
			if (tempUser.attempts >= MAX_REGISTRATION_ATTEMPTS) {
				tempUser.status = "banned";
				tempUser.expireTS =
					Date.now() + minutes(USER_BAN_TIME_IN_MINS);
				tempUser.attempts = 0;
				await tempUser.save();
				return res.status(400).send({
					msg: `You have exceeded the limit of attempts. Please try again after ${USER_BAN_TIME_IN_MINS} minutes`,
					status: "failed",
				});
			}
			tempUser.attempts += 1;
			tempUser.token = token;
			await tempUser.save();
		} else {
			return res.status(400).send({
				msg: "Your verification link has expired. Please try again",
				status: "failed",
			});
		}

		if (env.emailMode === "prod") {
			await sendVerificationMail(token, email);
		}

		return res.status(200).send({
			msg: "Verification mail sent",
			status: "success",
			dev: devOnly({
				token,
			}),
		});
	} catch (error) {
		return res.status(500).send({
			msg: "error registering user",
			status: "exited",
			error: showError(toError(error)),
		});
	}
};

export default register;
