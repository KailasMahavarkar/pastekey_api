import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose from "mongoose";

let replSet: MongoMemoryReplSet | undefined;

export const startTestDatabase = async (): Promise<void> => {
	replSet = await MongoMemoryReplSet.create({
		replSet: { count: 1 },
		binary: { version: "6.0.14" },
	});
	await mongoose.connect(replSet.getUri());
};

export const stopTestDatabase = async (): Promise<void> => {
	await mongoose.disconnect();
	if (replSet) {
		await replSet.stop();
		replSet = undefined;
	}
};

export const clearCollections = async (): Promise<void> => {
	const { db } = mongoose.connection;
	if (!db) {
		return;
	}
	const collections = await db.collections();
	await Promise.all(
		collections.map((collection) => collection.deleteMany({}))
	);
};
