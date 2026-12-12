import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { DriverDetail } from "../driver-detail";
import { ReviewDecision } from "../review-draft";

export type SubmitReviewInput = {
	readonly driverId: string;
	/** The latest Review in the detail the Admin decided from. */
	readonly latestReviewId: string | null;
	readonly decisions: readonly ReviewDecision[];
};

/**
 * Sends every decision of one Review and returns the Driver's updated detail.
 * Sensitive: the response carries ID images, bank details and signed file links.
 */
export async function submitReview({
	driverId,
	latestReviewId,
	decisions,
}: SubmitReviewInput): Promise<BackendResponse<DriverDetail>> {
	return apiClient<BackendResponse<DriverDetail>>(
		`admin/drivers/${encodeURIComponent(driverId)}/reviews`,
		{
			method: "POST",
			body: JSON.stringify({ latestReviewId, decisions }),
			skipDevLog: true,
		},
	);
}
