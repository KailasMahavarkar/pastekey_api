import type { Request, Response } from "express";
import UserModel from "./user.model";
import RefreshTokenModel from "./refresh-token.model";
import { validateLogin } from "./account.schemas";
import { hashPassword } from "./password";
import {
	buildTokenPayload,
	signAccessToken,
	signRefreshToken,
} from "./token.service";
import { safeEqualHex } from "../../core/crypto";
import { showAjvErrors } from "../../core/response";

const login = async (req: Request, res: Response): Promise<Response> => {
	try {
		const body: unknown = req.body;

		if (!validateLogin(body)) {
			return res.status(400).send({
				msg: "invalid schema",
				status: "failed",
				errors: showAjvErrors(validateLogin.errors),
			});
		}

		const password = hashPassword(
			body.password,
			req.context.options.encrypt
		);

		const user = await UserModel.findOne({
			username: body.username,
		}).lean();

		if (user) {
			if (user.status !== "active") {
				return res.status(400).send({
					msg: `Username has been ${user.status}`,
					status: "exited",
				});
			}

			if (safeEqualHex(user.password, password)) {
				const payload = buildTokenPayload(user);
				const accessToken = signAccessToken(payload);
				const refreshToken = signRefreshToken(payload);

				try {
					await new RefreshTokenModel({
						token: refreshToken,
					}).save();
				} catch {
					return res.status(500).send({
						msg: "refresh token to db failed",
						status: "exited",
					});
				}

				return res.status(200).send({
					msg: "successfully fetched token data",
					status: "success",
					data: {
						accessToken,
						refreshToken,
					},
				});
			}
		}

		return res.status(400).send({
			msg: "Username and Password does not match",
			status: "failed",
		});
	} catch {
		return res.status(500).send({
			msg: "Login Failed",
			status: "failed",
		});
	}
};

export default login;
