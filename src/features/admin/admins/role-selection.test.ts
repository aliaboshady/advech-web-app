import { describe, expect, it } from "vitest";
import { roleChange, selectableIds, toggleRole } from "./role-selection";

const held = [
	{ id: "r-1", name: "One" },
	{ id: "r-2", name: "Two" },
];

describe("roleChange", () => {
	it("is unchanged for the same set in any order", () => {
		expect(roleChange(held, ["r-2", "r-1"])).toBe("unchanged");
		expect(roleChange([], [])).toBe("unchanged");
	});

	it("sees an added, dropped or swapped Role", () => {
		expect(roleChange(held, ["r-1"])).toBe("changed");
		expect(roleChange(held, ["r-1", "r-2", "r-3"])).toBe("changed");
		expect(roleChange(held, ["r-1", "r-3"])).toBe("changed");
		expect(roleChange([], ["r-1"])).toBe("changed");
	});

	it("marks the save that removes every Role", () => {
		expect(roleChange(held, [])).toBe("removes-all");
	});
});

describe("selectableIds", () => {
	it("keeps only ticks for Roles that still exist", () => {
		expect(selectableIds(["r-1", "gone"], [{ id: "r-1" }])).toEqual(["r-1"]);
	});
});

describe("toggleRole", () => {
	it("ticks and unticks one Role", () => {
		expect(toggleRole(["r-1"], "r-2")).toEqual(["r-1", "r-2"]);
		expect(toggleRole(["r-1", "r-2"], "r-1")).toEqual(["r-2"]);
	});
});
