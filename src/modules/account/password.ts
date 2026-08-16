import env from "../../config/env";
import { sha512Hex } from "../../core/crypto";

export const hashPassword = (raw: string, clientPreHashed: boolean): string => {
	let value = raw;
	if (clientPreHashed) {
		value = sha512Hex(sha512Hex(value) + env.passwordSalt);
	}
	return sha512Hex(value + env.passwordSalt);
};
