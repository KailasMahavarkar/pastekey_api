export const categories = [
	"general",
	"coding",
	"document",
	"secret",
	"other",
] as const;
export type Category = (typeof categories)[number];

export const pasteStatuses = [
	"active",
	"inactive",
	"banned",
	"expired",
	"deleted",
] as const;
export type PasteStatus = (typeof pasteStatuses)[number];

export const privacyLevels = ["public", "private", "unlisted"] as const;
export type Privacy = (typeof privacyLevels)[number];

export const adTypes = ["low", "medium", "high"] as const;
export type AdType = (typeof adTypes)[number];

export const programmingLanguages = [
	"text",
	"javascript",
	"html",
	"css",
	"json",
	"python",
	"xml",
	"sql",
	"java",
	"rust",
	"cpp",
	"php",
	"wast",
	"lezer",
] as const;
export type ProgrammingLanguage = (typeof programmingLanguages)[number];

export const userRoles = ["member", "admin"] as const;
export type UserRole = (typeof userRoles)[number];
