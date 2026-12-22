import type { PermissionKey } from "@/features/access/permission-keys";
import { permissionPickerItems } from "./permission-picker-items";
import { Permission } from "./types";

const GROUPS = [
	{
		id: "drivers",
		keys: [
			"drivers:read",
			"drivers:approve",
			"documents:review",
			"locations:read",
		],
	},
	{
		id: "access",
		keys: ["admins:read", "admins:invite", "roles:manage", "audit:read"],
	},
	{ id: "campaigns", keys: ["campaigns:read"] },
	{ id: "setup", keys: ["lookups:manage", "rejection-reasons:manage"] },
] as const satisfies readonly {
	id: string;
	keys: readonly PermissionKey[];
}[];

export type PermissionGroupId = (typeof GROUPS)[number]["id"] | "other";

export type PermissionGroup = {
	readonly id: PermissionGroupId;
	readonly items: readonly Permission[];
};

/**
 * The catalog under the headings the form shows. A key no group names, from the
 * catalog or already on the Role, goes under `other`.
 */
export function groupPermissions(
	catalog: readonly Permission[],
	selectedKeys: readonly string[],
): readonly PermissionGroup[] {
	const items = permissionPickerItems(catalog, selectedKeys);
	const grouped = new Set<string>(GROUPS.flatMap((group) => group.keys));
	const named: PermissionGroup[] = GROUPS.map((group) => ({
		id: group.id,
		items: group.keys.flatMap((key) =>
			items.filter((item) => item.key === key),
		),
	}));
	const other: PermissionGroup = {
		id: "other",
		items: items.filter((item) => !grouped.has(item.key)),
	};
	return [...named, other].filter((group) => group.items.length > 0);
}

export function heldCount(
	items: readonly Permission[],
	selectedKeys: readonly string[],
): number {
	return items.filter((item) => selectedKeys.includes(item.key)).length;
}

/** What a group's checkbox shows. */
export function groupState(
	items: readonly Permission[],
	selectedKeys: readonly string[],
): boolean | "indeterminate" {
	const held = heldCount(items, selectedKeys);
	if (held === 0) {
		return false;
	}
	return held === items.length ? true : "indeterminate";
}

export function togglePermission(
	selectedKeys: readonly string[],
	key: string,
): string[] {
	if (selectedKeys.includes(key)) {
		return selectedKeys.filter((item) => item !== key);
	}
	return [...selectedKeys, key];
}

/** Selects the whole group, or clears it when all of it is already held. */
export function toggleGroup(
	selectedKeys: readonly string[],
	items: readonly Permission[],
): string[] {
	const keys = items.map((item) => item.key);
	if (groupState(items, selectedKeys) === true) {
		return selectedKeys.filter((key) => !keys.includes(key));
	}
	return [
		...selectedKeys,
		...keys.filter((key) => !selectedKeys.includes(key)),
	];
}

/** A Driver action without `drivers:read` can't be reached through this Role alone. */
export function lacksDriversRead(selectedKeys: readonly string[]): boolean {
	return (
		!selectedKeys.includes("drivers:read") &&
		(selectedKeys.includes("drivers:approve") ||
			selectedKeys.includes("documents:review"))
	);
}
