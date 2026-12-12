import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { CatalogRejectionReason, CreateRejectionReasonBody } from "../types";

/** Creates one Rejection reason. The key is fixed after this request. */
export async function createRejectionReason(
	body: CreateRejectionReasonBody,
): Promise<BackendResponse<CatalogRejectionReason>> {
	return apiClient<BackendResponse<CatalogRejectionReason>>(
		"admin/rejection-reasons",
		{
			method: "POST",
			body: JSON.stringify(body),
		},
	);
}
