import type { ErrorObject } from "ajv";
import { devOnly } from "./mode";

export type ResponseStatus =
	| "success"
	| "failed"
	| "exited"
	| "unauthorized"
	| "overflow";

export interface ApiError {
	exists: true;
	error: {
		message: string;
		stack: string | undefined;
	};
}

export interface AjvErrorView {
	key: string | undefined;
	message: string | undefined;
	params: Record<string, unknown>;
}

export const showError = (error: Error): ApiError => ({
	exists: true,
	error: {
		message: error.message,
		stack: devOnly(error.stack),
	},
});

export const showAjvErrors = (
	errors: ErrorObject[] | null | undefined
): AjvErrorView[] =>
	(errors ?? []).map((error) => ({
		key: error.instancePath.split("/")[1],
		message: error.message,
		params: error.params as Record<string, unknown>,
	}));

export const toError = (value: unknown): Error =>
	value instanceof Error ? value : new Error(String(value));
