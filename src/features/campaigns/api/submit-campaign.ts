import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { Campaign } from "../types";

/** Hands an editable, gap-free Campaign to review. */
export const submitCampaign = async (
	campaignId: string,
): Promise<BackendResponse<Campaign>> =>
	apiClient<BackendResponse<Campaign>>(`campaigns/${campaignId}/submit`, {
		method: "POST",
	});
