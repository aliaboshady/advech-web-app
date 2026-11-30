import { describe, expect, it } from "vitest";
import { listStatuses } from "./list-statuses";

describe("listStatuses", () => {
	it("hides archived Campaigns when the Advertiser has picked no status", () => {
		expect(listStatuses([])).toEqual([
			"DRAFT",
			"PENDING_REVIEW",
			"NEEDS_CHANGES",
			"APPROVED",
			"SCHEDULED",
			"LIVE",
			"COMPLETED",
			"REJECTED",
			"PAUSED",
		]);
	});

	it("sends exactly the picked statuses, archived included", () => {
		expect(listStatuses(["ARCHIVED"])).toEqual(["ARCHIVED"]);
		expect(listStatuses(["LIVE", "ARCHIVED"])).toEqual(["LIVE", "ARCHIVED"]);
	});
});
