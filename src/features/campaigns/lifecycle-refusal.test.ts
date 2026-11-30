import { describe, expect, it } from "vitest";
import { isStaleCampaignRefusal } from "./lifecycle-refusal";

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
