import { describe, expect, it } from "vitest";
import {
	groupPermissions,
	groupState,
	lacksDriversRead,
	toggleGroup,
	togglePermission,
} from "./permission-groups";

const permission = (key: string) => ({ key, description: `About ${key}` });

const catalog = [
	"admins:read",
	"billing:manage",
	"campaigns:read",
	"documents:review",
	"drivers:approve",
	"drivers:read",
	"lookups:manage",
].map(permission);

const keysByGroup = (selected: string[] = []) =>
	groupPermissions(catalog, selected).map((group) => [
		group.id,
		group.items.map((item) => item.key),
	]);

describe("groupPermissions", () => {
	it("groups the catalog in a fixed order, with unknown keys under other", () => {
		expect(keysByGroup()).toEqual([
			["drivers", ["drivers:read", "drivers:approve", "documents:review"]],
			["access", ["admins:read"]],
			["campaigns", ["campaigns:read"]],
			["setup", ["lookups:manage"]],
			["other", ["billing:manage"]],
		]);
	});

	it("keeps a held key the catalog does not list", () => {
		expect(keysByGroup(["retired:permission"]).at(-1)).toEqual([
			"other",
			["billing:manage", "retired:permission"],
		]);
	});

	it("leaves out a group with nothing in it", () => {
		expect(groupPermissions([permission("campaigns:read")], [])).toHaveLength(
			1,
		);
	});
});

describe("group selection", () => {
	const items = ["drivers:read", "drivers:approve"].map(permission);

	it("is off, partial or on by how many of its keys are held", () => {
		expect(groupState(items, ["roles:manage"])).toBe(false);
		expect(groupState(items, ["drivers:read"])).toBe("indeterminate");
		expect(groupState(items, ["drivers:approve", "drivers:read"])).toBe(true);
	});

	it("selects the whole group unless it is already all held", () => {
		expect(toggleGroup(["roles:manage", "drivers:read"], items)).toEqual([
			"roles:manage",
			"drivers:read",
			"drivers:approve",
		]);
		expect(
			toggleGroup(["drivers:read", "roles:manage", "drivers:approve"], items),
		).toEqual(["roles:manage"]);
	});

	it("toggles one key", () => {
		expect(togglePermission(["a"], "b")).toEqual(["a", "b"]);
		expect(togglePermission(["a", "b"], "a")).toEqual(["b"]);
	});
});

describe("lacksDriversRead", () => {
	it("is true when a Driver action is granted without viewing Drivers", () => {
		expect(lacksDriversRead(["drivers:approve"])).toBe(true);
		expect(lacksDriversRead(["documents:review"])).toBe(true);
		expect(lacksDriversRead(["documents:review", "drivers:read"])).toBe(false);
		expect(lacksDriversRead(["roles:manage"])).toBe(false);
	});
});
