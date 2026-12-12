import { describe, expect, it } from "vitest";
import { parseDriverQueueSearch } from "./list-search";

describe("parseDriverQueueSearch", () => {
	it("reads a picked status, including all of them", () => {
		expect(parseDriverQueueSearch({ status: "APPROVED" })).toEqual({
			status: "APPROVED",
		});
		expect(parseDriverQueueSearch({ status: "ALL" })).toEqual({
			status: "ALL",
		});
	});

	it("leaves out the default status and sort, and unknown ones", () => {
		expect(
			parseDriverQueueSearch({
				status: "PENDING_REVIEW",
				sort: "updatedAt",
				order: "asc",
			}),
		).toEqual({});
		expect(parseDriverQueueSearch({ status: "banana", sort: "city" })).toEqual(
			{},
		);
	});

	it("keeps the newest-first order", () => {
		expect(parseDriverQueueSearch({ order: "desc" })).toEqual({
			order: "desc",
		});
	});
});
