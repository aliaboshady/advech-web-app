import { describe, expect, it } from "vitest";
import { buildAdminListQuery } from "./build-admin-list-query";

const base = { page: 1, limit: 10, state: "ALL" } as const;
const query = (payload: Parameters<typeof buildAdminListQuery>[0]) =>
	Object.fromEntries(buildAdminListQuery(payload));

describe("buildAdminListQuery", () => {
	it("opens newest first, with no search and no state", () => {
		expect(query(base)).toEqual({
			page: "1",
			limit: "10",
			sortBy: "createdAt",
			sortOrder: "DESC",
		});
	});

	it("sends the sort, upper-cased", () => {
		expect(
			query({ ...base, page: 3, orderBy: "email", orderType: "asc" }),
		).toMatchObject({ page: "3", sortBy: "email", sortOrder: "ASC" });
	});

	it("sends one state, and none for All", () => {
		expect(query({ ...base, state: "INVITED" }).state).toBe("INVITED");
		expect(query(base)).not.toHaveProperty("state");
	});

	it("leaves out a search under two characters", () => {
		expect(query({ ...base, search: " a " })).not.toHaveProperty("search");
		expect(query({ ...base, search: "   " })).not.toHaveProperty("search");
		expect(query({ ...base, search: " mo " }).search).toBe("mo");
	});

	it("never sends a search over 100 characters", () => {
		expect(query({ ...base, search: "a".repeat(150) }).search).toHaveLength(
			100,
		);
	});
});
