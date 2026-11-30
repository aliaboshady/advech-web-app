import { describe, expect, it } from "vitest";
import {
	isStaleCampaignRefusal,
	lifecycleRefusalMessage,
	submissionGaps,
} from "./lifecycle-refusal";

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
		["an empty missing list", { missing: [] }],
		["a missing list with no string codes", { missing: [3, null] }],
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

describe("lifecycleRefusalMessage", () => {
	it("names the Campaign's current status when the backend gives it", () => {
		const error = {
			code: "CAMPAIGN_NOT_WITHDRAWABLE",
			message: "from the server",
			details: { status: "APPROVED" },
		};
		expect(lifecycleRefusalMessage(error, "en")).toBe(
			"This Campaign is no longer pending review, so it cannot be withdrawn. Its status is now Approved.",
		);
		expect(lifecycleRefusalMessage(error, "ar")).toBe(
			"لم تعد هذه الحملة قيد المراجعة، لذلك لا يمكن سحبها. حالتها الآن: معتمدة.",
		);
	});

	it.each([
		"CAMPAIGN_NOT_SUBMITTABLE",
		"CAMPAIGN_NOT_ARCHIVABLE",
		"CAMPAIGN_NOT_DELETABLE",
	])("names the current status for %s", (code) => {
		expect(
			lifecycleRefusalMessage(
				{ code, message: "", details: { status: "LIVE" } },
				"en",
			),
		).toMatch(/\. Its status is now Live\.$/);
	});

	it.each([
		["no status", {}],
		["details normalised to an empty list", []],
		["a status the web does not know", { status: "TELEPORTED" }],
	])("keeps the catalog message alone with %s", (_, details) => {
		const error = {
			code: "CAMPAIGN_NOT_DELETABLE",
			message: "from the server",
			details,
		};
		expect(lifecycleRefusalMessage(error, "en")).toBe(
			"This Campaign is no longer a draft, so it cannot be deleted",
		);
		expect(lifecycleRefusalMessage(error, "ar")).toBe(
			"لم تعد هذه الحملة مسودة، لذلك لا يمكن حذفها",
		);
	});

	it("does not name a status for refusals that are not about status", () => {
		expect(
			lifecycleRefusalMessage(
				{
					code: "CAMPAIGN_INCOMPLETE",
					message: "",
					details: { status: "DRAFT" },
				},
				"en",
			),
		).toBe("This Campaign still has gaps to fill before it can be submitted");
	});

	it("keeps the server message for a code the catalog does not know", () => {
		expect(
			lifecycleRefusalMessage(
				{ code: "SOMETHING_NEW", message: "from the server", details: [] },
				"en",
			),
		).toBe("from the server");
	});

	it("shows nothing for an Advertiser who is no longer approved", () => {
		// The session refresh sends them to their status screen instead.
		expect(
			lifecycleRefusalMessage(
				{ code: "ADVERTISER_NOT_APPROVED", message: "", details: [] },
				"en",
			),
		).toBeNull();
	});

	it("shows the message of a failure that never reached the backend", () => {
		expect(lifecycleRefusalMessage(new Error("You are offline"), "en")).toBe(
			"You are offline",
		);
	});

	it("shows nothing for an unrecognised failure", () => {
		expect(lifecycleRefusalMessage(undefined, "en")).toBeNull();
	});
});
