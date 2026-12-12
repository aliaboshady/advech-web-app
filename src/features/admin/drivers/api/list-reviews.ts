import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { DriverReview } from "../review-history";

export const REVIEWS_PER_PAGE = 10;

export type ListReviewsInput = {
	readonly driverId: string;
	readonly page: number;
};

/** One page of the Driver's Reviews, newest first. Notes can name the Driver. */
export async function listReviews({
	driverId,
	page,
}: ListReviewsInput): Promise<BackendResponse<DriverReview[]>> {
	const query = new URLSearchParams({
		page: String(page),
		limit: String(REVIEWS_PER_PAGE),
	});
	return apiClient<BackendResponse<DriverReview[]>>(
		`admin/drivers/${encodeURIComponent(driverId)}/reviews?${query.toString()}`,
		{ method: "GET", skipDevLog: true },
	);
}
