import { describe, expect, it } from "vitest";
import {
	buildDriverListQuery,
	DEFAULT_DRIVER_QUEUE_SORT,
} from "./build-driver-list-query";
import { DEFAULT_DRIVER_QUEUE_STATUS } from "./driver-summary";

function query(params: URLSearchParams): Record<string, string> {
	return Object.fromEntries(params.entries());
}

describe("buildDriverListQuery", () => {
	it("opens on PENDING_REVIEW, oldest update first", () => {
		expect(DEFAULT_DRIVER_QUEUE_STATUS).toBe("PENDING_REVIEW");
		expect(DEFAULT_DRIVER_QUEUE_SORT).toEqual({
			sortBy: "updatedAt",
			sortType: "asc",
		});
		expect(
			query(
				buildDriverListQuery({
					page: 1,
					limit: 10,
					search: "",
					orderBy: DEFAULT_DRIVER_QUEUE_SORT.sortBy,
					orderType: DEFAULT_DRIVER_QUEUE_SORT.sortType,
					status: DEFAULT_DRIVER_QUEUE_STATUS,
				}),
			),
		).toEqual({
			page: "1",
			limit: "10",
			sortBy: "updatedAt",
			sortOrder: "ASC",
			status: "PENDING_REVIEW",
		});
	});

	it("sends a search of two characters or more, trimmed", () => {
		expect(
			buildDriverListQuery({
				page: 2,
				limit: 25,
				search: "  Mo ",
				orderBy: "updatedAt",
				orderType: "desc",
				status: "APPROVED",
			}).get("search"),
		).toBe("Mo");
	});

	it("leaves a one-character search out", () => {
		expect(
			buildDriverListQuery({
				page: 1,
				limit: 10,
				search: " a ",
				orderBy: "updatedAt",
				orderType: "asc",
				status: "PENDING_REVIEW",
			}).has("search"),
		).toBe(false);
	});

	it("upper-cases a descending sort order", () => {
		expect(
			buildDriverListQuery({
				page: 1,
				limit: 10,
				search: "",
				orderBy: "updatedAt",
				orderType: "desc",
				status: "PENDING_REVIEW",
			}).get("sortOrder"),
		).toBe("DESC");
	});

	it("leaves status out for every status", () => {
		expect(
			buildDriverListQuery({
				page: 3,
				limit: 50,
				search: "",
				orderBy: "updatedAt",
				orderType: "asc",
				status: "ALL",
			}).has("status"),
		).toBe(false);
	});

	it("falls back to the default sort when none is given", () => {
		const params = buildDriverListQuery({
			page: 1,
			limit: 10,
			status: "PENDING_REVIEW",
		});
		expect(params.get("sortBy")).toBe("updatedAt");
		expect(params.get("sortOrder")).toBe("ASC");
		expect(params.has("search")).toBe(false);
	});
});
