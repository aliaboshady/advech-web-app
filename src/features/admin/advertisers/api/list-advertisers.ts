import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { AdvertiserSummary } from "../advertiser-summary";
import {
	AdvertiserListPayload,
	buildAdvertiserListQuery,
} from "../build-advertiser-list-query";

/** One page of Advertisers. The backend pages, searches and sorts. */
export async function listAdvertisers(
	payload: AdvertiserListPayload,
): Promise<BackendResponse<AdvertiserSummary[]>> {
	return apiClient<BackendResponse<AdvertiserSummary[]>>(
		`admin/advertisers?${buildAdvertiserListQuery(payload).toString()}`,
		{ method: "GET" },
	);
}
