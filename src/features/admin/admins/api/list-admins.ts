import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { AdminSummary } from "../admin-summary";
import {
	AdminListPayload,
	buildAdminListQuery,
} from "../build-admin-list-query";

/** One page of the Admin directory. The backend pages, searches and sorts. */
export async function listAdmins(
	payload: AdminListPayload,
): Promise<BackendResponse<AdminSummary[]>> {
	return apiClient<BackendResponse<AdminSummary[]>>(
		`admin/admins?${buildAdminListQuery(payload).toString()}`,
		{ method: "GET" },
	);
}
