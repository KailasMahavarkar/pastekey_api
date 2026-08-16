import Ajv, { type Schema, type ValidateFunction } from "ajv";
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
import { expirySpanNames, type ExpirySpan } from "../../core/time";

const ajv = new Ajv();

export interface PasteRequestFlags {
	hash?: boolean;
	compress?: boolean;
	encrypt?: boolean;
	decrypt?: boolean;
	burnByUnique?: boolean;
}

export interface CreatePasteBody {
	tag?: string;
	title?: string;
	privacy?: Privacy;
	status?: PasteStatus;
	note?: string;
	category?: Category;
	maxViews?: number;
	expiry?: ExpirySpan;
	data?: string[];
	adType?: AdType;
	language?: ProgrammingLanguage;
	eseed?: string;
	vseed?: string;
	ect?: string;
	vct?: string;
	password?: string;
	masterkey?: string;
	options?: PasteRequestFlags;
	tools?: { language?: ProgrammingLanguage };
}

const createPasteSchema: Schema = {
	type: "object",
	properties: {
		tag: { type: "string" },
		title: { type: "string", maxLength: 70 },
		privacy: { type: "string", enum: [...privacyLevels] },
		status: { type: "string", enum: [...pasteStatuses] },
		note: { type: "string", maxLength: 500 },
		category: { type: "string", enum: [...categories] },
		maxViews: { type: "number" },
		expiry: { type: "string", enum: [...expirySpanNames] },
		data: { type: "array", items: { type: "string" } },
		adType: { type: "string", enum: [...adTypes] },
		language: { type: "string", enum: [...programmingLanguages] },
		eseed: { type: "string" },
		vseed: { type: "string" },
		ect: { type: "string" },
		vct: { type: "string" },
		password: { type: "string" },
		masterkey: { type: "string" },
		options: { type: "object" },
		tools: { type: "object" },
	},
};

export interface UpdatePasteProps {
	title?: string;
	category?: Category;
	data?: string[];
	status?: PasteStatus;
	vseed?: string;
	vct?: string;
	password?: string;
	adType?: AdType;
	language?: ProgrammingLanguage;
}

export interface UpdatePasteBody {
	tag: string;
	masterkey?: string;
	eseed?: string;
	password?: string;
	updateProps?: UpdatePasteProps;
}

const updatePasteSchema: Schema = {
	type: "object",
	properties: {
		tag: { type: "string" },
		masterkey: { type: "string" },
		eseed: { type: "string" },
		password: { type: "string" },
		updateProps: {
			type: "object",
			properties: {
				title: { type: "string" },
				category: { type: "string", enum: [...categories] },
				data: { type: "array", items: { type: "string" } },
				status: { type: "string", enum: [...pasteStatuses] },
				vseed: { type: "string" },
				vct: { type: "string" },
				password: { type: "string" },
				adType: { type: "string", enum: [...adTypes] },
				language: {
					type: "string",
					enum: [...programmingLanguages],
				},
			},
		},
	},
	required: ["tag"],
};

export interface DeletePasteBody {
	tag: string;
	eseed: string;
	masterkey?: string;
}

const deletePasteSchema: Schema = {
	type: "object",
	properties: {
		tag: { type: "string" },
		eseed: { type: "string" },
		masterkey: { type: "string" },
	},
	required: ["tag", "eseed"],
};

export const validateCreatePaste: ValidateFunction<CreatePasteBody> =
	ajv.compile<CreatePasteBody>(createPasteSchema);

export const validateUpdatePaste: ValidateFunction<UpdatePasteBody> =
	ajv.compile<UpdatePasteBody>(updatePasteSchema);

export const validateDeletePaste: ValidateFunction<DeletePasteBody> =
	ajv.compile<DeletePasteBody>(deletePasteSchema);
