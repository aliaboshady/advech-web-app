import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";

/** Deletes a draft Campaign together with its Creative. */
export const deleteCampaign = async (
	campaignId: string,
): Promise<BackendResponse<never>> =>
	apiClient<BackendResponse<never>>(`campaigns/${campaignId}`, {
		method: "DELETE",
	});
