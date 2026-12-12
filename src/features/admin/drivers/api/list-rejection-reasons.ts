import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { RejectionReason } from "../driver-detail";

/** The active Rejection reasons that apply to one document type. */
export async function listRejectionReasons(
	documentTypeKey: string,
): Promise<BackendResponse<RejectionReason[]>> {
	const query = new URLSearchParams({ documentTypeKey });
	return apiClient<BackendResponse<RejectionReason[]>>(
		`admin/rejection-reasons?${query.toString()}`,
		{ method: "GET" },
	);
}
