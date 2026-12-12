import { describe, expect, it } from "vitest";
import { completesDateRange, parseCampaignListSearch } from "./list-search";

describe("parseCampaignListSearch", () => {
	it("reads the picked statuses and Flight dates", () => {
		expect(
			parseCampaignListSearch({
				status: ["LIVE", "DRAFT"],
				from: "2026-10-01",
				to: "2026-10-31",
				sort: "startDate",
				page: 2,
			}),
		).toEqual({
			status: ["LIVE", "DRAFT"],
			from: "2026-10-01",
			to: "2026-10-31",
			sort: "startDate",
			page: 2,
		});
	});

	it("drops unknown and repeated statuses, and an empty pick", () => {
		expect(
			parseCampaignListSearch({ status: ["LIVE", "banana", "LIVE"] }),
		).toEqual({ status: ["LIVE"] });
		expect(parseCampaignListSearch({ status: [] })).toEqual({});
		expect(parseCampaignListSearch({ status: "banana" })).toEqual({});
	});

	it("accepts a single status written by hand", () => {
		expect(parseCampaignListSearch({ status: "LIVE" })).toEqual({
			status: ["LIVE"],
		});
	});

	it("drops an end date with no start, which the picker cannot show", () => {
		expect(parseCampaignListSearch({ to: "2026-10-09" })).toEqual({});
	});

	it("drops dates that are not real days, and an end before the start", () => {
		expect(
			parseCampaignListSearch({ from: "2026-02-30", to: "yesterday" }),
		).toEqual({});
		expect(
			parseCampaignListSearch({ from: "2026-10-09", to: "2026-10-01" }),
		).toEqual({ from: "2026-10-09" });
	});
});

describe("completesDateRange", () => {
	const startClick = { from: "2026-10-05", to: "2026-10-05" };

	it("is true when the end click extends the start click's day", () => {
		expect(
			completesDateRange(startClick, { from: "2026-10-05", to: "2026-10-09" }),
		).toBe(true);
		expect(
			completesDateRange(startClick, { from: "2026-10-01", to: "2026-10-05" }),
		).toBe(true);
	});

	it("is false for the start click, a new range and clearing", () => {
		expect(completesDateRange({}, startClick)).toBe(false);
		expect(
			completesDateRange(
				{ from: "2026-10-05", to: "2026-10-09" },
				{ from: "2026-10-05", to: "2026-10-12" },
			),
		).toBe(false);
		expect(completesDateRange(startClick, {})).toBe(false);
	});
});
