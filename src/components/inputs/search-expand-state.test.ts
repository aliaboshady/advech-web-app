import { describe, expect, it } from "vitest";
import { isSearchExpanded } from "./search-expand-state";

describe("isSearchExpanded", () => {
	it("is expanded while focused, even when empty", () => {
		expect(isSearchExpanded({ focused: true, value: "" })).toBe(true);
	});
	it("is expanded while unfocused if it holds a term (after blur, or restored from the URL on first render)", () => {
		expect(isSearchExpanded({ focused: false, value: "Cairo" })).toBe(true);
	});
	it("is collapsed when unfocused and empty", () => {
		expect(isSearchExpanded({ focused: false, value: "" })).toBe(false);
	});
	it("treats a blank term as empty", () => {
		expect(isSearchExpanded({ focused: false, value: "   " })).toBe(false);
	});
});
