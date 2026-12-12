import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { type AuditQuery, auditExportParams } from "../audit-log-search";

/**
 * Every event matching the filters, as the CSV file's bytes. Fetched with the
 * Bearer token, which a plain link cannot send. A refusal (such as
 * `AUDIT_EXPORT_TOO_LARGE`) is the usual JSON error body, returned as `error`.
 */
export async function exportAuditEvents(
	query: AuditQuery,
): Promise<BackendResponse<Blob>> {
	const response = await apiClient<Response>(
		`admin/audit-events/export?${auditExportParams(query).toString()}`,
		{ method: "GET", skipParseJson: true },
	);
	if (!response.ok) {
		const body = (await response.json()) as BackendResponse<never>;
		if (!body?.error) {
			throw new Error(response.statusText || `HTTP ${response.status}`);
		}
		return { success: false, error: body.error };
	}
	// The bytes as they came: the byte-order mark lets Excel read Arabic.
	return { success: true, data: await response.blob() };
}
