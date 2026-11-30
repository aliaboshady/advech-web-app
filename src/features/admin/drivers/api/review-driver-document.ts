import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { DriverDetail } from "../driver-detail";

export type DocumentDecision = "approve" | "reject";

export type ReviewDriverDocumentInput = {
	readonly driverId: string;
	readonly documentKey: string;
	readonly decision: DocumentDecision;
	/** Required for reject. The Driver reads it. */
	readonly reason?: string;
};

/**
 * Approves or rejects one Document and returns the Driver's updated detail.
 * Sensitive: the response carries ID images, bank details and signed file links.
 */
export async function reviewDriverDocument(
	input: ReviewDriverDocumentInput,
): Promise<BackendResponse<DriverDetail>> {
	const path = `admin/drivers/${encodeURIComponent(input.driverId)}/documents/${encodeURIComponent(input.documentKey)}/${input.decision}`;
	return apiClient<BackendResponse<DriverDetail>>(path, {
		method: "POST",
		skipDevLog: true,
		...(input.decision === "reject"
			? { body: JSON.stringify({ reason: input.reason ?? "" }) }
			: {}),
	});
}
