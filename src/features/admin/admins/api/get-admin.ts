import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { AdminDetail } from "../admin-summary";

/** Loads one Admin, with their Effective permissions, by User id. */
export async function getAdmin(
	userId: string,
): Promise<BackendResponse<AdminDetail>> {
	return apiClient<BackendResponse<AdminDetail>>(
		`admin/admins/${encodeURIComponent(userId)}`,
		{ method: "GET" },
	);
}
