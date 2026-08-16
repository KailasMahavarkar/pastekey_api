import { describe, expect, it } from "vitest";
import {
	expirySpans,
	expiryTimestamp,
	isExpirySpan,
} from "../../src/core/time";

describe("expirySpans", () => {
	it("maps 3 weeks to 21 days", () => {
		expect(expirySpans["3 weeks"]).toBe(21 * 24 * 60 * 60 * 1000);
	});

	it("keeps spans strictly increasing where expected", () => {
		expect(expirySpans["2 weeks"]).toBeLessThan(expirySpans["3 weeks"]);
		expect(expirySpans["3 weeks"]).toBeLessThan(expirySpans["1 month"]);
	});
});

describe("isExpirySpan", () => {
	it("accepts known spans and rejects unknowns", () => {
		expect(isExpirySpan("5 years")).toBe(true);
		expect(isExpirySpan("2 minutes")).toBe(false);
		expect(isExpirySpan(42)).toBe(false);
	});
});

describe("expiryTimestamp", () => {
	it("offsets from the provided base", () => {
		expect(expiryTimestamp("1 minute", 1000)).toBe(61000);
	});
});
