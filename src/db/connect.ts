import mongoose from "mongoose";

let connected = false;

export const connectToDatabase = async (uri: string): Promise<void> => {
	if (connected) {
		return;
	}
	await mongoose.connect(uri, {
		serverSelectionTimeoutMS: 5000,
		retryWrites: true,
	});
	connected = true;
};

export const disconnectFromDatabase = async (): Promise<void> => {
	if (!connected) {
		return;
	}
	await mongoose.disconnect();
	connected = false;
};
