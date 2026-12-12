import { describe, expect, it } from "vitest";
import { parseAdvertiserQueueSearch } from "./list-search";

describe("parseAdvertiserQueueSearch", () => {
	it("reads the status, search and sort", () => {
		expect(
			parseAdvertiserQueueSearch({
				status: "SUSPENDED",
				q: "nile",
				sort: "companyName",
				order: "asc",
			}),
		).toEqual({
			status: "SUSPENDED",
			q: "nile",
			sort: "companyName",
			order: "asc",
		});
	});

	it("leaves out defaults and unknown values", () => {
		expect(
			parseAdvertiserQueueSearch({
				status: "PENDING_REVIEW",
				sort: "createdAt",
				order: "desc",
			}),
		).toEqual({});
		expect(parseAdvertiserQueueSearch({ status: "banana" })).toEqual({});
	});
});
