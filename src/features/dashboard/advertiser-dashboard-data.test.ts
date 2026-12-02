import { describe, expect, it } from "vitest";
import type { Campaign, CampaignStatus } from "@/features/campaigns/types";
import { buildAdvertiserDashboard } from "./advertiser-dashboard-data";

const campaign = (
	id: string,
	status: CampaignStatus,
	missing: string[] = [],
): Campaign =>
	({
		id,
		name: `Campaign ${id}`,
		status,
		budget: { total: { amount: "1000", currency: "EGP" }, daily: null },
		completeness: { missing },
	}) as unknown as Campaign;

const empty = {
	live: { data: [], meta: { total: 0 } },
	recent: { data: [] },
	needsAction: { data: [] },
	zones: { data: [] },
};

describe("buildAdvertiserDashboard", () => {
	it("counts live Campaigns and Zones from the list totals", () => {
		const result = buildAdvertiserDashboard({
			...empty,
			live: { data: [campaign("1", "LIVE")], meta: { total: 8 } },
			zones: { data: [], meta: { total: 12 } },
		});
		expect(result.liveCampaigns).toBe(8);
		expect(result.zones).toBe(12);
	});

	it("counts the Zones returned when the list has no meta", () => {
		const result = buildAdvertiserDashboard({
			...empty,
			zones: { data: [{}, {}, {}] },
		});
		expect(result.zones).toBe(3);
	});

	it("keeps recent Campaigns in order with name, status and Budget", () => {
		const result = buildAdvertiserDashboard({
			...empty,
			recent: { data: [campaign("2", "DRAFT"), campaign("1", "LIVE")] },
		});
		expect(result.recent.map((c) => [c.id, c.status])).toEqual([
			["2", "DRAFT"],
			["1", "LIVE"],
		]);
		expect(result.recent[0].budget).toEqual({
			total: { amount: "1000", currency: "EGP" },
			daily: null,
		});
	});

	it("flags NEEDS_CHANGES Campaigns and drafts that have gaps, not complete drafts", () => {
		const result = buildAdvertiserDashboard({
			...empty,
			needsAction: {
				data: [
					campaign("a", "NEEDS_CHANGES"),
					campaign("b", "DRAFT", ["timeZone", "creative"]),
					campaign("c", "DRAFT"),
				],
			},
		});
		expect(result.needsAction).toEqual([
			{
				id: "a",
				name: "Campaign a",
				status: "NEEDS_CHANGES",
				reason: { kind: "needsChanges" },
				step: "review",
			},
			{
				id: "b",
				name: "Campaign b",
				status: "DRAFT",
				reason: { kind: "gaps", steps: ["targeting", "creative"] },
				step: "targeting",
			},
		]);
	});
});
