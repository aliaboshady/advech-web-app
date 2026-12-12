import type { AdminAccess } from "@/features/access/admin-access";
import { ROLE_NAME_MAX_LENGTH } from "./role-validation";
import { Role, RoleFormValues } from "./types";

/**
 * A free name for a copy of a Role, within the name limit. `format` words the
 * copy; `attempt` starts at 1.
 */
export function duplicateName(
	name: string,
	takenNames: readonly string[],
	format: (name: string, attempt: number) => string,
): string {
	for (let attempt = 1; ; attempt++) {
		const candidate = format(name, attempt).slice(0, ROLE_NAME_MAX_LENGTH);
		// Past the limit the number is cut off; let the save report the clash.
		if (!takenNames.includes(candidate) || attempt > takenNames.length) {
			return candidate;
		}
	}
}

/** Whether saving would send something different from what is already there. */
export function isRoleChanged(
	values: RoleFormValues,
	saved: RoleFormValues,
): boolean {
	const held = new Set(saved.permissions);
	return (
		values.name.trim() !== saved.name.trim() ||
		values.description.trim() !== saved.description.trim() ||
		values.permissions.length !== held.size ||
		values.permissions.some((key) => !held.has(key))
	);
}

/**
 * Whether changing a Role would take `roles:manage` from the signed-in Admin.
 * `nextPermissions` is null when the Role is being deleted.
 */
export function removesOwnRolesManage(
	access: AdminAccess | null,
	roles: readonly Role[],
	roleId: string,
	nextPermissions: readonly string[] | null,
): boolean {
	if (access === null || access.isSuperAdmin) {
		return false;
	}
	const heldIds = new Set(access.roles.map((role) => role.id));
	const grants = (role: Role) =>
		heldIds.has(role.id) && role.permissions.includes("roles:manage");
	return (
		roles.some((role) => role.id === roleId && grants(role)) &&
		!nextPermissions?.includes("roles:manage") &&
		!roles.some((role) => role.id !== roleId && grants(role))
	);
}
