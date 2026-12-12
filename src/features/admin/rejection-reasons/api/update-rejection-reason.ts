import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import {
	CatalogRejectionReason,
	RetireRejectionReasonBody,
	UpdateRejectionReasonBody,
} from "../types";

/** Relabels, retargets, retires or restores a Rejection reason. */
export async function updateRejectionReason(input: {
	readonly key: string;
	readonly body: UpdateRejectionReasonBody | RetireRejectionReasonBody;
}): Promise<BackendResponse<CatalogRejectionReason>> {
	return apiClient<BackendResponse<CatalogRejectionReason>>(
		`admin/rejection-reasons/${encodeURIComponent(input.key)}`,
		{
			method: "PATCH",
			body: JSON.stringify(input.body),
		},
	);
}
