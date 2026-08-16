import type { RequestHandler } from "express";
import env from "../config/env";
import { safeEqualHex, sha512Hex } from "../core/crypto";
import type { UserRole } from "../modules/paste/paste.types";
import type { UserProps } from "../modules/account/user.model";

export interface RequestOptionFlags {
	hash: boolean;
	compress: boolean;
	encrypt: boolean;
	decrypt: boolean;
}

export interface RequestContext {
	owner: string;
	role: UserRole;
	user: UserProps | null;
	options: RequestOptionFlags;
	testKeyValid: boolean;
}

const headerValue = (value: string | string[] | undefined): string =>
	Array.isArray(value) ? value[0] ?? "" : value ?? "";

const readOptionFlags = (body: unknown): RequestOptionFlags => {
	let options: unknown;
	if (typeof body === "object" && body !== null && "options" in body) {
		options = (body as { options: unknown }).options;
	}
	const flag = (key: string): boolean =>
		typeof options === "object" &&
		options !== null &&
		(options as Record<string, unknown>)[key] === true;
	return {
		hash: flag("hash"),
		compress: flag("compress"),
		encrypt: flag("encrypt"),
		decrypt: flag("decrypt"),
	};
};

const isTestKeyValid = (rawKey: string): boolean => {
	if (!env.testKeyHash || !rawKey) {
		return false;
	}
	return safeEqualHex(sha512Hex(rawKey), env.testKeyHash);
};

export const requestContext: RequestHandler = (req, _res, next) => {
	req.context = {
		owner: "default",
		role: "member",
		user: null,
		options: readOptionFlags(req.body),
		testKeyValid: isTestKeyValid(headerValue(req.headers["x-test-key"])),
	};
	next();
};
