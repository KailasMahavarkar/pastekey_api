import { Schema, model } from "mongoose";
import {
	adTypes,
	categories,
	pasteStatuses,
	privacyLevels,
	programmingLanguages,
	type AdType,
	type Category,
	type PasteStatus,
	type Privacy,
	type ProgrammingLanguage,
} from "./paste.types";
import { DEFAULT_EXPIRY, expirySpanNames, type ExpirySpan } from "../../core/time";

export interface PasteProps {
	_id: string;
	title: string;
	privacy: Privacy;
	owner: string;
	category: Category;
	data: string[];
	size: number;
	maxViews: number;
	note: string;
	eseed: string;
	vseed: string;
	ect: string;
	vct: string;
	language: ProgrammingLanguage;
	adType: AdType;
	expiry: ExpirySpan;
	status: PasteStatus;
	createdAt: number;
	updateAt: number;
	expireAt: number;
	paidViews: number;
	uniqueViews: number;
	totalViews: number;
	paidEarnings: number;
	unpaidEarnings: number;
	reportedCount: number;
	burnByUnique: boolean;
	version: number;
}

const pasteSchema = new Schema<PasteProps>({
	_id: { type: String, required: true },
	title: { type: String, required: true, default: "Untitled" },
	privacy: { type: String, enum: privacyLevels, default: "public" },
	owner: { type: String, required: true, default: "default" },
	category: { type: String, enum: categories, default: "general" },
	data: { type: [String], required: true, default: [] },
	size: { type: Number, required: true, default: 0 },
	maxViews: { type: Number, default: 1000000000 },
	note: { type: String, required: true, default: "add note" },
	eseed: { type: String, default: "" },
	vseed: { type: String, default: "" },
	ect: { type: String, default: "" },
	vct: { type: String, default: "" },
	language: {
		type: String,
		enum: programmingLanguages,
		default: "text",
	},
	adType: { type: String, enum: adTypes, default: "medium" },
	expiry: {
		type: String,
		enum: expirySpanNames,
		default: DEFAULT_EXPIRY,
	},
	status: {
		type: String,
		enum: pasteStatuses,
		required: true,
		default: "active",
	},
	createdAt: { type: Number, required: true, default: Date.now },
	updateAt: { type: Number, required: true, default: Date.now },
	expireAt: { type: Number, required: true },
	paidViews: { type: Number, required: true, default: 0 },
	uniqueViews: { type: Number, required: true, default: 0 },
	totalViews: { type: Number, required: true, default: 0 },
	paidEarnings: { type: Number, required: true, default: 0 },
	unpaidEarnings: { type: Number, required: true, default: 0 },
	reportedCount: { type: Number, required: true, default: 0 },
	burnByUnique: { type: Boolean, required: true, default: true },
	version: { type: Number, required: true, default: 1 },
});

const PasteModel = model<PasteProps>("Paste", pasteSchema);
export default PasteModel;
