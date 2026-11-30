import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { Campaign } from "../types";

/** Archives a Campaign past the draft stage. Archiving is one-way. */
export const archiveCampaign = async (
	campaignId: string,
): Promise<BackendResponse<Campaign>> =>
	apiClient<BackendResponse<Campaign>>(`campaigns/${campaignId}/archive`, {
		method: "POST",
	});
