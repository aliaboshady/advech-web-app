import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { type AuditQuery, auditListParams } from "../audit-log-search";
import type { AuditEvent } from "../types";

/** One page of Audit events, newest first. */
export async function listAuditEvents({
	query,
	page,
}: {
	query: AuditQuery;
	page: number;
}): Promise<BackendResponse<AuditEvent[]>> {
	return apiClient<BackendResponse<AuditEvent[]>>(
		`admin/audit-events?${auditListParams(query, page).toString()}`,
		{ method: "GET" },
	);
}
