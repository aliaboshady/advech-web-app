import { describe, expect, it } from "vitest";
import type { AdminAccess } from "@/features/access/admin-access";
import {
	duplicateName,
	isRoleChanged,
	removesOwnRolesManage,
} from "./role-draft";
import type { Role } from "./types";

const copyOf = (name: string, attempt: number) =>
	attempt === 1 ? `Copy of ${name}` : `Copy of ${name} ${attempt}`;

describe("duplicateName", () => {
	it("prefixes the name", () => {
		expect(duplicateName("Reviewer", ["Reviewer"], copyOf)).toBe(
			"Copy of Reviewer",
		);
	});

	it("numbers the copy when the name is taken", () => {
		expect(duplicateName("Reviewer", ["Copy of Reviewer"], copyOf)).toBe(
			"Copy of Reviewer 2",
		);
	});

	it("stays within the name limit", () => {
		expect(duplicateName("a".repeat(100), [], copyOf)).toHaveLength(100);
	});
});

describe("isRoleChanged", () => {
	const saved = {
		name: "Reviewer",
		description: "Reviews",
		permissions: ["a", "b"],
	};

	it("ignores Permission order and surrounding spaces", () => {
		expect(
			isRoleChanged(
				{ name: " Reviewer ", description: "Reviews", permissions: ["b", "a"] },
				saved,
			),
		).toBe(false);
	});

	it.each([
		{ name: "Other" },
		{ description: "" },
		{ permissions: ["a"] },
		{ permissions: ["a", "c"] },
	])("sees a change to %o", (change) => {
		expect(isRoleChanged({ ...saved, ...change }, saved)).toBe(true);
	});
});

describe("removesOwnRolesManage", () => {
	const role = (id: string, permissions: string[]): Role => ({
		id,
		name: id,
		permissions,
		adminCount: 1,
		createdAt: "",
		updatedAt: "",
	});
	const roles = [
		role("lead", ["roles:manage"]),
		role("second", ["roles:manage"]),
		role("reader", ["drivers:read"]),
	];
	const holding = (...ids: string[]): AdminAccess => ({
		isSuperAdmin: false,
		roles: ids.map((id) => ({ id, name: id })),
		permissions: ["roles:manage"],
	});

	it("is true when the only held Role granting it loses it or is deleted", () => {
		const access = holding("lead", "reader");
		expect(removesOwnRolesManage(access, roles, "lead", [])).toBe(true);
		expect(removesOwnRolesManage(access, roles, "lead", null)).toBe(true);
	});

	it("is false when the Role keeps it", () => {
		expect(
			removesOwnRolesManage(holding("lead"), roles, "lead", ["roles:manage"]),
		).toBe(false);
	});

	it("is false when another held Role grants it", () => {
		expect(
			removesOwnRolesManage(holding("lead", "second"), roles, "lead", null),
		).toBe(false);
	});

	it("is false for a Role the Admin does not hold, or that never granted it", () => {
		expect(removesOwnRolesManage(holding("lead"), roles, "second", null)).toBe(
			false,
		);
		expect(
			removesOwnRolesManage(holding("reader"), roles, "reader", null),
		).toBe(false);
	});

	it("never warns a Super-admin", () => {
		expect(
			removesOwnRolesManage(
				{ ...holding("lead"), isSuperAdmin: true },
				roles,
				"lead",
				null,
			),
		).toBe(false);
	});
});
