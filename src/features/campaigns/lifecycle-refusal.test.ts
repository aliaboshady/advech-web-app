import { describe, expect, it } from "vitest";
import { isStaleCampaignRefusal, submissionGaps } from "./lifecycle-refusal";

describe("isStaleCampaignRefusal", () => {
	it.each([
		"CAMPAIGN_NOT_SUBMITTABLE",
		"CAMPAIGN_NOT_WITHDRAWABLE",
		"CAMPAIGN_NOT_ARCHIVABLE",
		"CAMPAIGN_NOT_DELETABLE",
		"CAMPAIGN_NOT_FOUND",
	])("treats %s as a sign the shown status is out of date", (code) => {
		expect(
			isStaleCampaignRefusal({
				code,
				message: "",
				details: { status: "LIVE" },
			}),
		).toBe(true);
	});

	it.each([
		"CAMPAIGN_INCOMPLETE",
		"ADVERTISER_NOT_APPROVED",
		"VALIDATION_ERROR",
	])("does not treat %s as a status change", (code) => {
		expect(isStaleCampaignRefusal({ code, message: "" })).toBe(false);
	});

	it("does not treat a network failure as a status change", () => {
		expect(isStaleCampaignRefusal(new Error("offline"))).toBe(false);
	});
});

describe("submissionGaps", () => {
	it("returns the gaps a CAMPAIGN_INCOMPLETE refusal lists", () => {
		expect(
			submissionGaps({
				code: "CAMPAIGN_INCOMPLETE",
				message: "from the server",
				details: { missing: ["flightStartInPast", "creative"] },
			}),
		).toEqual(["flightStartInPast", "creative"]);
	});

	it("keeps only the string codes of a malformed list", () => {
		expect(
			submissionGaps({
				code: "CAMPAIGN_INCOMPLETE",
				message: "from the server",
				details: { missing: ["flight", 3, null] },
			}),
		).toEqual(["flight"]);
	});

	it.each([
		["details normalised to an empty list", []],
		["no missing list", { status: "DRAFT" }],
		["a missing value that is not a list", { missing: "flight" }],
	])("returns null for CAMPAIGN_INCOMPLETE with %s", (_, details) => {
		expect(
			submissionGaps({
				code: "CAMPAIGN_INCOMPLETE",
				message: "from the server",
				details,
			}),
		).toBeNull();
	});

	it.each([
		{ code: "CAMPAIGN_NOT_SUBMITTABLE", message: "", details: { missing: [] } },
		new Error("offline"),
		undefined,
	])("returns null for any other failure", (error) => {
		expect(submissionGaps(error)).toBeNull();
	});
});
