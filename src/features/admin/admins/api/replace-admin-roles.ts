import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { AdminDetail } from "../admin-summary";

export type ReplaceAdminRolesInput = {
	readonly userId: string;
	/** The complete set the Admin should hold; empty removes every Role. */
	readonly roleIds: readonly string[];
};

/**
 * Replaces an Admin's Roles and returns their updated detail. There is no
 * version check, so the last save wins.
 */
export async function replaceAdminRoles({
	userId,
	roleIds,
}: ReplaceAdminRolesInput): Promise<BackendResponse<AdminDetail>> {
	return apiClient<BackendResponse<AdminDetail>>(
		`admin/admins/${encodeURIComponent(userId)}/roles`,
		{ method: "PUT", body: JSON.stringify({ roleIds }) },
	);
}
