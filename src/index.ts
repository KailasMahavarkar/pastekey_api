import env from "./config/env";
import app from "./app";
import { connectToDatabase } from "./db/connect";

const start = async (): Promise<void> => {
	await connectToDatabase(env.dbUrl);
	app.listen(env.port, () => {
		console.log({
			msg: "paste api is live",
			status: "success",
		});
	});
};

start().catch((error: unknown) => {
	const message = error instanceof Error ? error.message : String(error);
	console.error("failed to start server:", message);
	process.exit(1);
});
