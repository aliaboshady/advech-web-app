import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { CatalogRejectionReason } from "../types";

/** Lists every Rejection reason, retired ones included. */
export async function listCatalogRejectionReasons(): Promise<
	BackendResponse<CatalogRejectionReason[]>
> {
	return apiClient<BackendResponse<CatalogRejectionReason[]>>(
		"admin/rejection-reasons?includeRetired=true",
		{ method: "GET" },
	);
}
