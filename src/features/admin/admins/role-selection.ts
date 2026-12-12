import type { RoleLabel } from "@/features/access/admin-access";

export type RoleChange = "unchanged" | "changed" | "removes-all";

/** What saving the ticked Roles would do to the ones the Admin holds. */
export function roleChange(
	held: readonly RoleLabel[],
	selected: readonly string[],
): RoleChange {
	const heldIds = new Set(held.map((role) => role.id));
	const isSame =
		heldIds.size === selected.length && selected.every((id) => heldIds.has(id));
	if (isSame) {
		return "unchanged";
	}
	return selected.length === 0 ? "removes-all" : "changed";
}

/** The ticks that name a Role which still exists. */
export function selectableIds(
	ids: readonly string[],
	roles: readonly { readonly id: string }[],
): string[] {
	const known = new Set(roles.map((role) => role.id));
	return ids.filter((id) => known.has(id));
}

export function toggleRole(selected: readonly string[], id: string): string[] {
	return selected.includes(id)
		? selected.filter((item) => item !== id)
		: [...selected, id];
}
