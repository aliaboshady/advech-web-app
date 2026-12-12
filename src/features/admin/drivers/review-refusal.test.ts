import { describe, expect, it } from "vitest";
import ar from "@/i18n/locales/ar.json";
import en from "@/i18n/locales/en.json";
import { reviewRefusal } from "./review-refusal";

describe("reviewRefusal", () => {
	it.each([
		["REVIEW_STALE", "promptReload"],
		["REVIEW_INCOMPLETE", "reload"],
		["DOCUMENT_NOT_REVISABLE", "reload"],
		["DOCUMENT_NOT_REVIEWABLE", "reload"],
		["DRIVER_NOT_IN_REVIEW", "reload"],
		["DRIVER_DOCUMENT_NOT_FOUND", "reload"],
		["DRIVER_NOT_FOUND", "reload"],
		["REJECTION_REASON_REQUIRED", "keep"],
		["REJECTION_REASON_NOT_APPLICABLE", "keep"],
		["DUPLICATE_DECISION", "keep"],
		["SOMETHING_NEW", "keep"],
	] as const)("%s: %s", (code, outcome) => {
		expect(reviewRefusal(code)).toBe(outcome);
	});

	it.each([
		"REVIEW_STALE",
		"REVIEW_INCOMPLETE",
		"DOCUMENT_NOT_REVISABLE",
		"REJECTION_REASON_REQUIRED",
		"REJECTION_REASON_NOT_APPLICABLE",
		"DUPLICATE_DECISION",
		"DRIVER_NOT_IN_REVIEW",
	] as const)("has a message for %s in both languages", (code) => {
		expect(en.errors[code]).toBeTruthy();
		expect(ar.errors[code]).toBeTruthy();
	});
});
