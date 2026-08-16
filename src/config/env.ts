import dotenv from "dotenv";

dotenv.config();

export type DeployMode = "dev" | "prod";

const toMode = (value: string | undefined): DeployMode =>
	value?.toLowerCase() === "prod" ? "prod" : "dev";

const required = (key: string): string => {
	const value = process.env[key];
	if (!value) {
		throw new Error(`missing required env var: ${key}`);
	}
	return value;
};

const mode = toMode(process.env.MODE);
const dbMode = toMode(process.env.DB_MODE);
const emailMode = toMode(process.env.EMAIL_MODE);

export interface Env {
	readonly mode: DeployMode;
	readonly dbMode: DeployMode;
	readonly emailMode: DeployMode;
	readonly port: number;
	readonly serverUrl: string;
	readonly dbUrl: string;
	readonly passwordSalt: string;
	readonly accessTokenSecret: string;
	readonly accessTokenExpiry: string;
	readonly refreshTokenSecret: string;
	readonly refreshTokenExpiry: string;
	readonly testKeyHash: string | undefined;
	readonly sibApiKey: string | undefined;
}

const env: Env = {
	mode,
	dbMode,
	emailMode,
	port: Number(process.env.PORT) || 2000,
	serverUrl:
		(mode === "prod"
			? process.env.SERVER_URL_PROD
			: process.env.SERVER_URL_DEV) ?? "http://localhost:3000",
	dbUrl: required(dbMode === "prod" ? "DB_URL_PROD" : "DB_URL_DEV"),
	passwordSalt: required("PASSWORD_SALT"),
	accessTokenSecret: required("ACCESS_TOKEN_SECRET"),
	accessTokenExpiry: required("ACCESS_TOKEN_EXPIRY"),
	refreshTokenSecret: required("REFRESH_TOKEN_SECRET"),
	refreshTokenExpiry: required("REFRESH_TOKEN_EXPIRY"),
	testKeyHash: process.env.X_TEST_KEY,
	sibApiKey: process.env.SIB_APIKEY,
};

export default env;
