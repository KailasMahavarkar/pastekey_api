import { Schema, model, Types } from "mongoose";
import { userRoles, type UserRole } from "../paste/paste.types";

export const accountStatuses = [
	"active",
	"inactive",
	"banned",
	"deleted",
] as const;
export type AccountStatus = (typeof accountStatuses)[number];

export interface PasteCounterProps {
	pasteCreated: number;
	pasteCreatedToday: number;
	pasteRead: number;
	pasteReadToday: number;
	pasteUpdated: number;
	pasteUpdatedToday: number;
}

export interface PaymentProps {
	paypal: string;
	upi: string;
	selected: "paypal" | "upi";
}

export interface SocialProps {
	facebook: string;
	twitter: string;
	instagram: string;
	website: string;
}

export interface UserProps {
	_id: Types.ObjectId;
	username: string;
	fullname?: string;
	email: string;
	apikey: string;
	resetToken?: string;
	password: string;
	role: UserRole;
	datejoined: number;
	lastlogin?: number;
	pastes: string[];
	status: AccountStatus;
	paidViews: number;
	unpaidViews: number;
	paidEarnings: number;
	unpaidEarnings: number;
	payment: PaymentProps;
	socials: SocialProps;
	pasteCounter: { paste: PasteCounterProps };
}

const defaultPasteCounter: PasteCounterProps = {
	pasteCreated: 0,
	pasteCreatedToday: 0,
	pasteRead: 0,
	pasteReadToday: 0,
	pasteUpdated: 0,
	pasteUpdatedToday: 0,
};

const userSchema = new Schema<UserProps>({
	username: { type: String, required: true },
	fullname: { type: String },
	email: { type: String, required: true },
	apikey: { type: String, required: true, index: true },
	resetToken: { type: String },
	password: { type: String, required: true },
	role: { type: String, required: true, enum: userRoles },
	datejoined: { type: Number, required: true },
	lastlogin: { type: Number },
	pastes: { type: [String], default: [] },
	status: {
		type: String,
		required: true,
		enum: accountStatuses,
	},
	paidViews: { type: Number, required: true, default: 0 },
	unpaidViews: { type: Number, required: true, default: 0 },
	paidEarnings: { type: Number, required: true, default: 0 },
	unpaidEarnings: { type: Number, required: true, default: 0 },
	payment: {
		paypal: { type: String, default: "" },
		upi: { type: String, default: "" },
		selected: {
			type: String,
			enum: ["paypal", "upi"],
			default: "upi",
		},
	},
	socials: {
		facebook: { type: String, default: "" },
		twitter: { type: String, default: "" },
		instagram: { type: String, default: "" },
		website: { type: String, default: "" },
	},
	pasteCounter: {
		paste: {
			type: {
				pasteCreated: { type: Number, required: true },
				pasteCreatedToday: { type: Number, required: true },
				pasteRead: { type: Number, required: true },
				pasteReadToday: { type: Number, required: true },
				pasteUpdated: { type: Number, required: true },
				pasteUpdatedToday: { type: Number, required: true },
			},
			default: defaultPasteCounter,
			_id: false,
		},
	},
});

const UserModel = model<UserProps>("User", userSchema);
export default UserModel;
