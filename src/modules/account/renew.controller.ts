import type { Request, Response } from "express";
import RefreshTokenModel from "./refresh-token.model";
import { signAccessToken, verifyRefreshToken } from "./token.service";

const bodyToken = (body: unknown): unknown => {
	if (typeof body !== "object" || body === null) {
		return undefined;
	}
	const record = body as Record<string, unknown>;
	return record.token ?? record.refreshToken;
};

const renewToken = async (req: Request, res: Response): Promise<Response> => {
	const currentRefreshToken = bodyToken(req.body);

	if (typeof currentRefreshToken !== "string" || !currentRefreshToken) {
		return res.status(400).json({
			msg: "token invalid or expired",
			status: "failed",
			code: "01",
		});
	}

	try {
		const stored = await RefreshTokenModel.findOne({
			token: currentRefreshToken,
		}).lean();

		if (!stored) {
			return res.status(400).json({
				msg: "token invalid or expired",
				status: "failed",
				code: "02",
			});
		}

		const payload = verifyRefreshToken(currentRefreshToken);
		if (!payload) {
			return res.status(400).json({
				msg: "token invalid or expired",
				status: "exited",
				code: "03",
			});
		}

		return res.status(200).json({
			msg: "Token Refresh successful",
			data: {
				accessToken: signAccessToken(payload),
			},
			status: "success",
		});
	} catch {
		return res.status(500).json({
			msg: "token invalid or expired",
			status: "exited",
		});
	}
};

export default renewToken;
