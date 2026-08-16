import type { Request, Response } from "express";
import { randomUUID } from "crypto";
import UserModel from "./user.model";
import TempUserModel from "./temp-user.model";
import { RANDOM_TOKEN_LENGTH } from "./token.util";

const verifyEmail = async (req: Request, res: Response): Promise<Response> => {
	const token: unknown =
		typeof req.body === "object" && req.body !== null
			? (req.body as Record<string, unknown>).token
			: undefined;

	if (typeof token !== "string" || token.length !== RANDOM_TOKEN_LENGTH) {
		return res.status(400).send({
			msg: "token invalid or expired",
			status: "unauthorized",
		});
	}

	try {
		const tempUser = await TempUserModel.findOne({
			token,
			expireTS: { $gt: Date.now() },
		});

		if (!tempUser) {
			return res.status(400).send({
				status: "failed",
				msg: "mail token is Invalid",
			});
		}

		try {
			const existingUser = await UserModel.findOne({
				$or: [
					{ username: tempUser.username },
					{ email: tempUser.email },
				],
			});

			if (existingUser) {
				await TempUserModel.deleteOne({ _id: tempUser._id });
				return res.status(400).send({
					status: "failed",
					msg: "username or email already registered",
				});
			}

			const user = new UserModel({
				username: tempUser.username,
				password: tempUser.password,
				email: tempUser.email,
				role: "member",
				datejoined: Date.now(),
				apikey: randomUUID().replace(/-/g, ""),
				lastlogin: Date.now(),
				pastes: [],
				status: "active",
			});
			await user.save();

			const cleanup = await TempUserModel.deleteOne({
				_id: tempUser._id,
			});

			if (cleanup.deletedCount !== 1) {
				await UserModel.deleteOne({ _id: user._id });
				return res.status(400).send({
					status: "failed",
					msg: "temp to user migration failed",
				});
			}

			return res.status(200).send({
				status: "success",
				msg: "Email Verified Successfully",
			});
		} catch {
			return res.status(400).send({
				status: "failed",
				msg: "temp to user migration failed",
			});
		}
	} catch {
		return res.status(500).send({
			status: "failed",
			msg: "mail verification failed",
		});
	}
};

export default verifyEmail;
