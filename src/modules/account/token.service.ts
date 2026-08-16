import jwt from "jsonwebtoken";
import env from "../../config/env";
import type { UserRole } from "../paste/paste.types";
import type { UserProps, AccountStatus } from "./user.model";

export interface TokenPayload {
	userId: string;
	username: string;
	email: string;
	role: UserRole;
	apikey: string;
	status: AccountStatus;
	datejoined: number;
}

export const buildTokenPayload = (user: UserProps): TokenPayload => ({
	userId: user._id.toString(),
	username: user.username,
	email: user.email,
	role: user.role,
	apikey: user.apikey,
	status: user.status,
	datejoined: user.datejoined,
});

export const signAccessToken = (payload: TokenPayload): string =>
	jwt.sign(payload, env.accessTokenSecret, {
		expiresIn: env.accessTokenExpiry,
	});

export const signRefreshToken = (payload: TokenPayload): string =>
	jwt.sign(payload, env.refreshTokenSecret, {
		expiresIn: env.refreshTokenExpiry,
	});

const isTokenPayload = (value: unknown): value is TokenPayload => {
	if (typeof value !== "object" || value === null) {
		return false;
	}
	const record = value as Record<string, unknown>;
	return (
		typeof record.userId === "string" &&
		typeof record.username === "string" &&
		typeof record.email === "string" &&
		typeof record.role === "string" &&
		typeof record.apikey === "string" &&
		typeof record.status === "string" &&
		typeof record.datejoined === "number"
	);
};

export const verifyRefreshToken = (token: string): TokenPayload | null => {
	try {
		const parsed: unknown = jwt.verify(token, env.refreshTokenSecret);
		if (!isTokenPayload(parsed)) {
			return null;
		}
		return {
			userId: parsed.userId,
			username: parsed.username,
			email: parsed.email,
			role: parsed.role,
			apikey: parsed.apikey,
			status: parsed.status,
			datejoined: parsed.datejoined,
		};
	} catch {
		return null;
	}
};
