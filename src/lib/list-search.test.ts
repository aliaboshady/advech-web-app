import { describe, expect, it } from "vitest";
import { parsePagedSearch } from "./list-search";

const options = {
	sortKeys: ["createdAt", "name"],
	defaultSort: { sortBy: "createdAt", sortType: "desc" },
} as const;

const parse = (search: Record<string, unknown>) =>
	parsePagedSearch(search, options);

describe("parsePagedSearch", () => {
	it("reads the page, page size, search and sort", () => {
		expect(
			parse({ page: 3, limit: "20", q: "eid", sort: "name", order: "asc" }),
		).toEqual({ page: 3, limit: 20, q: "eid", sort: "name", order: "asc" });
	});

	it("leaves defaults out, so an untouched list has a bare URL", () => {
		expect(
			parse({ page: 1, limit: 10, q: "", sort: "createdAt", order: "desc" }),
		).toEqual({});
	});

	it("drops values the list cannot show", () => {
		expect(
			parse({ page: -1, limit: 7, q: "  ", sort: "budget", order: "up" }),
		).toEqual({});
		expect(parse({ page: 1.5, limit: "many", q: ["a"] })).toEqual({});
	});

	it("keeps a search that looks like a number as text", () => {
		expect(parse({ q: 2026 })).toEqual({ q: "2026" });
	});
});
