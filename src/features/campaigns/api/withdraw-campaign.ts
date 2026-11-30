import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { Campaign } from "../types";

/** Pulls a `PENDING_REVIEW` Campaign out of the review queue, back to draft. */
export const withdrawCampaign = async (
	campaignId: string,
): Promise<BackendResponse<Campaign>> =>
	apiClient<BackendResponse<Campaign>>(`campaigns/${campaignId}/withdraw`, {
		method: "POST",
	});
