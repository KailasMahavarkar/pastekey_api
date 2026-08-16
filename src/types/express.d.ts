import type { RequestContext } from "../http/context";

declare global {
	namespace Express {
		interface Request {
			context: RequestContext;
		}
	}
}

export {};
