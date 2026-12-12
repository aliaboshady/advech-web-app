import { describe, expect, it } from "vitest";
import { parseAdminDirectorySearch } from "./list-search";

describe("parseAdminDirectorySearch", () => {
	it("keeps search, page, sort and state", () => {
		expect(
			parseAdminDirectorySearch({
				q: "mona",
				page: 2,
				sort: "email",
				order: "asc",
				state: "SUSPENDED",
			}),
		).toEqual({
			q: "mona",
			page: 2,
			sort: "email",
			order: "asc",
			state: "SUSPENDED",
		});
	});

	it("drops defaults and values it does not know", () => {
		expect(
			parseAdminDirectorySearch({
				state: "ALL",
				sort: "createdAt",
				order: "desc",
			}),
		).toEqual({});
		expect(
			parseAdminDirectorySearch({ state: "DELETED", sort: "firstName" }),
		).toEqual({});
	});
});
