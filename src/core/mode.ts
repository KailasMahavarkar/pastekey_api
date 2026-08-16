import env from "../config/env";

export const devOnly = <T>(value: T): T | undefined =>
	env.mode === "dev" ? value : undefined;
