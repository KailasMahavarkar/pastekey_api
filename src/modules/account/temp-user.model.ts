import { Schema, model, Types } from "mongoose";

export const tempUserStatuses = ["pending", "banned", "expired"] as const;
export type TempUserStatus = (typeof tempUserStatuses)[number];

export interface TempUserProps {
	_id: Types.ObjectId;
	email: string;
	username: string;
	password: string;
	token: string;
	status: TempUserStatus;
	attempts: number;
	createTS: number;
	expireTS: number;
	updateTS: number;
}

const tempUserSchema = new Schema<TempUserProps>({
	email: { type: String, required: true },
	username: { type: String, required: true },
	password: { type: String, required: true },
	token: { type: String, required: true },
	status: {
		type: String,
		required: true,
		enum: tempUserStatuses,
		default: "pending",
	},
	attempts: { type: Number, required: true, default: 0 },
	createTS: { type: Number, required: true, default: Date.now },
	expireTS: { type: Number, required: true, default: Date.now },
	updateTS: { type: Number, required: true, default: Date.now },
});

const TempUserModel = model<TempUserProps>("Temp", tempUserSchema);
export default TempUserModel;
