import { describe, expect, it } from "vitest";
import { DEFAULT_ADVERTISER_QUEUE_STATUS } from "./advertiser-summary";
import {
	buildAdvertiserListQuery,
	DEFAULT_ADVERTISER_QUEUE_SORT,
} from "./build-advertiser-list-query";

function query(params: URLSearchParams): Record<string, string> {
	return Object.fromEntries(params.entries());
}

describe("buildAdvertiserListQuery", () => {
	it("opens on PENDING_REVIEW, newest first", () => {
		expect(DEFAULT_ADVERTISER_QUEUE_STATUS).toBe("PENDING_REVIEW");
		expect(DEFAULT_ADVERTISER_QUEUE_SORT).toEqual({
			sortBy: "createdAt",
			sortType: "desc",
		});
		expect(
			query(
				buildAdvertiserListQuery({
					page: 1,
					limit: 10,
					search: "",
					orderBy: DEFAULT_ADVERTISER_QUEUE_SORT.sortBy,
					orderType: DEFAULT_ADVERTISER_QUEUE_SORT.sortType,
					status: DEFAULT_ADVERTISER_QUEUE_STATUS,
				}),
			),
		).toEqual({
			page: "1",
			limit: "10",
			sortBy: "createdAt",
			sortOrder: "DESC",
			status: "PENDING_REVIEW",
		});
	});

	it("sends a search of two characters or more, trimmed", () => {
		expect(
			buildAdvertiserListQuery({
				page: 2,
				limit: 25,
				search: "  Ni ",
				orderBy: "createdAt",
				orderType: "desc",
				status: "APPROVED",
			}).get("search"),
		).toBe("Ni");
	});

	it("leaves a one-character search out", () => {
		expect(
			buildAdvertiserListQuery({
				page: 1,
				limit: 10,
				search: " a ",
				orderBy: "createdAt",
				orderType: "desc",
				status: "PENDING_REVIEW",
			}).has("search"),
		).toBe(false);
	});

	it("upper-cases a descending sort order", () => {
		expect(
			buildAdvertiserListQuery({
				page: 1,
				limit: 10,
				search: "",
				orderBy: "createdAt",
				orderType: "desc",
				status: "PENDING_REVIEW",
			}).get("sortOrder"),
		).toBe("DESC");
	});

	it("leaves status out for every status", () => {
		expect(
			buildAdvertiserListQuery({
				page: 3,
				limit: 50,
				search: "",
				orderBy: "createdAt",
				orderType: "desc",
				status: "ALL",
			}).has("status"),
		).toBe(false);
	});

	it("falls back to the default sort when none is given", () => {
		const params = buildAdvertiserListQuery({
			page: 1,
			limit: 10,
			status: "PENDING_REVIEW",
		});
		expect(params.get("sortBy")).toBe("createdAt");
		expect(params.get("sortOrder")).toBe("DESC");
		expect(params.has("search")).toBe(false);
	});
});
