import { describe, expect, it } from "vitest";
import { resolveBlockingCampaigns, zoneInUseCampaignIds } from "./zone-delete";

describe("zoneInUseCampaignIds", () => {
	it("reads the blocking Campaign ids from a ZONE_IN_USE refusal", () => {
		expect(
			zoneInUseCampaignIds({
				code: "ZONE_IN_USE",
				message: "Zone is in use",
				details: { campaignIds: ["campaign-1", "campaign-2"] },
			}),
		).toEqual(["campaign-1", "campaign-2"]);
	});

	it("returns no ids when the refusal has no details", () => {
		expect(
			zoneInUseCampaignIds({ code: "ZONE_IN_USE", message: "Zone is in use" }),
		).toEqual([]);
	});

	it("returns no ids when campaignIds is not a list of strings", () => {
		expect(
			zoneInUseCampaignIds({
				code: "ZONE_IN_USE",
				message: "Zone is in use",
				details: { campaignIds: "campaign-1" },
			}),
		).toEqual([]);
		expect(
			zoneInUseCampaignIds({
				code: "ZONE_IN_USE",
				message: "Zone is in use",
				details: [{ field: "campaignIds" }],
			}),
		).toEqual([]);
		expect(
			zoneInUseCampaignIds({
				code: "ZONE_IN_USE",
				message: "Zone is in use",
				details: { campaignIds: ["campaign-1", 7, null] },
			}),
		).toEqual(["campaign-1"]);
	});

	it("returns no ids for any other refusal", () => {
		expect(
			zoneInUseCampaignIds({
				code: "ZONE_NOT_FOUND",
				message: "Zone not found",
				details: { campaignIds: ["campaign-1"] },
			}),
		).toEqual([]);
		expect(zoneInUseCampaignIds(new Error("offline"))).toEqual([]);
		expect(zoneInUseCampaignIds(undefined)).toEqual([]);
	});
});

describe("resolveBlockingCampaigns", () => {
	it("names each blocking Campaign, in the order given", async () => {
		const names: Record<string, string> = {
			"campaign-1": "Ramadan push",
			"campaign-2": "Summer sale",
		};
		const campaigns = await resolveBlockingCampaigns(
			["campaign-2", "campaign-1"],
			async (id) => ({ data: { name: names[id] } }),
		);
		expect(campaigns).toEqual([
			{ id: "campaign-2", name: "Summer sale" },
			{ id: "campaign-1", name: "Ramadan push" },
		]);
	});

	it("leaves the name empty for a Campaign that cannot be read", async () => {
		const campaigns = await resolveBlockingCampaigns(
			["campaign-1", "campaign-2", "campaign-3"],
			async (id) => {
				if (id === "campaign-1") {
					return {
						error: { code: "CAMPAIGN_NOT_FOUND", message: "not found" },
					};
				}
				if (id === "campaign-2") {
					throw new Error("offline");
				}
				return { data: { name: "Summer sale" } };
			},
		);
		expect(campaigns).toEqual([
			{ id: "campaign-1", name: null },
			{ id: "campaign-2", name: null },
			{ id: "campaign-3", name: "Summer sale" },
		]);
	});
});
