import { encryptAes, numericSeed, sha512Hex } from "../../core/crypto";

export const SEED_LENGTH = 64;
export const MAX_PASTE_DATA_BYTES = 0.35 * 1024 * 1024;

export const DEFAULT_READ_PASSWORD = "123";
export const DEFAULT_MASTERKEY = "1234";

export interface ServerSeeds {
	eseed: string;
	vseed: string;
	ect: string;
	vct: string;
}

const encryptOrThrow = (value: unknown, key: string): string => {
	const ciphertext = encryptAes(value, key);
	if (ciphertext === null) {
		throw new Error("encryption failed");
	}
	return ciphertext;
};

export const generateServerSeeds = (
	password: string,
	masterkey: string
): ServerSeeds => {
	const eseed = numericSeed(SEED_LENGTH);
	const vseed = numericSeed(SEED_LENGTH);
	return {
		eseed,
		vseed,
		ect: encryptOrThrow(eseed, sha512Hex(masterkey)),
		vct: encryptOrThrow(vseed, sha512Hex(password)),
	};
};

export const rotateViewSeed = (
	password: string
): { vseed: string; vct: string } => {
	const vseed = numericSeed(SEED_LENGTH);
	return {
		vseed,
		vct: encryptOrThrow(vseed, sha512Hex(password)),
	};
};

export const encryptPasteData = (
	data: readonly string[],
	passwordHash: string
): string[] => data.map((tab) => encryptOrThrow(tab, passwordHash));

export const dataSizeBytes = (data: readonly string[]): number =>
	data.reduce((total, tab) => total + tab.length, 0);

export const dataSizeKb = (data: readonly string[]): number =>
	dataSizeBytes(data) / 1024;
