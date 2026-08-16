import AES from "crypto-js/aes";
import SHA512 from "crypto-js/sha512";
import core from "crypto-js/core";
import { randomInt, timingSafeEqual } from "crypto";

export const sha512Hex = (message: string): string =>
	SHA512(message).toString();

export const numericSeed = (length = 64): string => {
	let seed = "";
	for (let index = 0; index < length; index++) {
		seed += randomInt(0, 10);
	}
	return seed;
};

export const encryptAes = (value: unknown, key: string): string | null => {
	try {
		return AES.encrypt(JSON.stringify(value), key).toString();
	} catch {
		return null;
	}
};

export const decryptAes = (ciphertext: string, key: string): unknown => {
	try {
		const decrypted = AES.decrypt(ciphertext, key);
		return JSON.parse(decrypted.toString(core.enc.Utf8));
	} catch {
		return null;
	}
};

export const safeEqualHex = (left: string, right: string): boolean => {
	const leftBuffer = Buffer.from(left);
	const rightBuffer = Buffer.from(right);
	if (leftBuffer.length !== rightBuffer.length) {
		return false;
	}
	return timingSafeEqual(leftBuffer, rightBuffer);
};
