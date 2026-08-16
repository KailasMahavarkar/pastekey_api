const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const expirySpans = {
	"1 minute": MINUTE,
	"5 minutes": 5 * MINUTE,
	"15 minutes": 15 * MINUTE,
	"30 minutes": 30 * MINUTE,
	"45 minutes": 45 * MINUTE,
	"1 hour": HOUR,
	"2 hours": 2 * HOUR,
	"4 hours": 4 * HOUR,
	"8 hours": 8 * HOUR,
	"12 hours": 12 * HOUR,
	"1 day": DAY,
	"3 days": 3 * DAY,
	"1 week": 7 * DAY,
	"2 weeks": 14 * DAY,
	"3 weeks": 21 * DAY,
	"1 month": 30 * DAY,
	"3 months": 90 * DAY,
	"6 months": 180 * DAY,
	"1 year": 365 * DAY,
	"3 years": 3 * 365 * DAY,
	"5 years": 5 * 365 * DAY,
	"10 years": 10 * 365 * DAY,
} as const;

export type ExpirySpan = keyof typeof expirySpans;

export const expirySpanNames = Object.keys(expirySpans) as ExpirySpan[];

export const DEFAULT_EXPIRY: ExpirySpan = "5 years";

export const isExpirySpan = (value: unknown): value is ExpirySpan =>
	typeof value === "string" && value in expirySpans;

export const expiryTimestamp = (span: ExpirySpan, from = Date.now()): number =>
	from + expirySpans[span];
