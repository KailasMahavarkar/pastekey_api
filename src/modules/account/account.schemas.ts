import Ajv, { type Schema, type ValidateFunction } from "ajv";

const ajv = new Ajv();

export interface RegisterBody {
	email: string;
	username: string;
	password: string;
	options?: { encrypt?: boolean };
}

const registerSchema: Schema = {
	type: "object",
	properties: {
		email: { type: "string", minLength: 3, maxLength: 100 },
		username: { type: "string", minLength: 3, maxLength: 20 },
		password: { type: "string", minLength: 1, maxLength: 200 },
		options: { type: "object" },
	},
	required: ["email", "username", "password"],
};

export interface LoginBody {
	username: string;
	password: string;
	options?: { encrypt?: boolean };
}

const loginSchema: Schema = {
	type: "object",
	properties: {
		username: { type: "string", minLength: 1, maxLength: 100 },
		password: { type: "string", minLength: 1, maxLength: 200 },
		options: { type: "object" },
	},
	required: ["username", "password"],
};

export interface ResetRequestBody {
	email?: string;
	token?: string;
	password?: string;
}

const resetSchema: Schema = {
	type: "object",
	properties: {
		email: { type: "string", maxLength: 100 },
		token: { type: "string", maxLength: 100 },
		password: { type: "string", maxLength: 200 },
	},
};

export const validateRegister: ValidateFunction<RegisterBody> =
	ajv.compile<RegisterBody>(registerSchema);

export const validateLogin: ValidateFunction<LoginBody> =
	ajv.compile<LoginBody>(loginSchema);

export const validateReset: ValidateFunction<ResetRequestBody> =
	ajv.compile<ResetRequestBody>(resetSchema);
