import AES from "crypto-js/aes";
import SHA512 from "crypto-js/sha512";
import core from "crypto-js/core";
import { randomInt } from "crypto";

export const hash512 = (message) => SHA512(message).toString();

export const fakeNumString = (length = 5) => {
	let temp = "";
	for (let x = 0; x < length; x++) {
		temp += randomInt(0, 10);
	}
	return temp;
};

export const encryptAES = (obj: any, key: string) => {
	try {
		return AES.encrypt(JSON.stringify(obj), key).toString();
	} catch (error) {
		return -1;
	}
};

export const decryptAES = (encrypted: string, key: string) => {
	try {
		const decrypted = AES.decrypt(encrypted, key);
		return JSON.parse(decrypted.toString(core.enc.Utf8));
	} catch (error) {
		return -1;
	}
};
