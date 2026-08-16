import { describe, expect, it } from "vitest";
import {
	decryptAes,
	encryptAes,
	numericSeed,
	safeEqualHex,
	sha512Hex,
} from "../../src/core/crypto";

describe("sha512Hex", () => {
	it("produces a stable 128-char hex digest", () => {
		const digest = sha512Hex("pastekey");
		expect(digest).toHaveLength(128);
		expect(digest).toBe(sha512Hex("pastekey"));
	});
});

describe("numericSeed", () => {
	it("returns exactly the requested length", () => {
		expect(numericSeed(64)).toHaveLength(64);
		expect(numericSeed(5)).toHaveLength(5);
	});

	it("contains only digits", () => {
		expect(numericSeed(64)).toMatch(/^\d{64}$/);
	});
});

describe("encryptAes / decryptAes", () => {
	it("round-trips a string", () => {
		const ciphertext = encryptAes("secret-tab", "key");
		expect(ciphertext).not.toBeNull();
		expect(decryptAes(ciphertext as string, "key")).toBe("secret-tab");
	});

	it("returns null for a wrong key", () => {
		const ciphertext = encryptAes("secret-tab", "key") as string;
		expect(decryptAes(ciphertext, "wrong-key")).toBeNull();
	});

	it("returns null for garbage ciphertext", () => {
		expect(decryptAes("", "key")).toBeNull();
		expect(decryptAes("not-a-ciphertext", "key")).toBeNull();
	});
});

describe("safeEqualHex", () => {
	it("matches equal strings and rejects different ones", () => {
		expect(safeEqualHex("abc", "abc")).toBe(true);
		expect(safeEqualHex("abc", "abd")).toBe(false);
		expect(safeEqualHex("abc", "abcd")).toBe(false);
	});
});
