import type { RoleLabel } from "@/features/access/admin-access";
import type { User } from "@/features/users/types";

/**
 * What the directory shows for an Admin. The backend derives it: an invited
 * or suspended Admin cannot be told apart by `status` alone.
 */
export const ADMIN_STATES = ["INVITED", "ACTIVE", "SUSPENDED"] as const;

export type AdminState = (typeof ADMIN_STATES)[number];

/** The state filter's "every state", which sends no `state`. */
export const ADMIN_STATE_ALL = "ALL";

export type AdminStateFilter = AdminState | typeof ADMIN_STATE_ALL;

/** One row of the Admin directory. `id` is the Admin's User id. */
export type AdminSummary = {
	readonly id: string;
	readonly email: string | null;
	readonly firstName: string | null;
	readonly lastName: string | null;
	readonly status: User["status"];
	readonly state: AdminState;
	readonly isSuperAdmin: boolean;
	readonly roles: readonly RoleLabel[];
	readonly createdAt: string;
};

/** The Admin's full name, or null when they have none (most invited Admins). */
export function adminFullName(
	admin: Pick<AdminSummary, "firstName" | "lastName">,
): string | null {
	const name = [admin.firstName, admin.lastName]
		.map((part) => part?.trim() ?? "")
		.filter((part) => part.length > 0)
		.join(" ");
	return name.length > 0 ? name : null;
}

/** One Admin with their Effective permissions: what they can do right now. */
export type AdminDetail = AdminSummary & {
	/** Keys, which may include ones this dashboard does not know yet. */
	readonly permissions: readonly string[];
};
