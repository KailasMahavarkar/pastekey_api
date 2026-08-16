import type { RequestHandler } from "express";
import UserModel from "../modules/account/user.model";

const apiKeyOf = (value: string | string[] | undefined): string =>
	Array.isArray(value) ? value[0] ?? "" : value ?? "";

export const apiKeyAuthLoose: RequestHandler = async (req, _res, next) => {
	const apikey = apiKeyOf(req.headers["x-api-key"]);
	if (apikey) {
		const user = await UserModel.findOne({ apikey }).lean();
		if (user) {
			req.context.user = user;
			req.context.role = user.role;
			req.context.owner = user.username;
		}
	}
	next();
};
