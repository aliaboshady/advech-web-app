import { beforeEach, describe, expect, it } from "vitest";
import {
	forgetListSearches,
	lastListSearch,
	rememberListSearch,
} from "./last-list-search";

describe("last list search", () => {
	beforeEach(forgetListSearches);

	it("gives a clean list when none was shown", () => {
		expect(lastListSearch("/campaigns")).toEqual({});
	});

	it("returns how each list was last shown", () => {
		rememberListSearch("/campaigns", { page: 3 });
		rememberListSearch("/zones", { q: "tower" });
		expect(lastListSearch("/campaigns")).toEqual({ page: 3 });
		rememberListSearch("/campaigns", {});
		expect(lastListSearch("/campaigns")).toEqual({});
		expect(lastListSearch("/zones")).toEqual({ q: "tower" });
	});

	it("forgets everything when the session ends", () => {
		rememberListSearch("/zones", { q: "tower" });
		forgetListSearches();
		expect(lastListSearch("/zones")).toEqual({});
	});
});
