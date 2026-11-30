import type { Campaign } from "@/features/campaigns/types";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse } from "@/types";

/** A Campaign that still targets a Zone, so the Zone can't be deleted yet. */
export type BlockingCampaign = {
	id: string;
	/** Null when the Campaign couldn't be read; it is shown with a generic label. */
	name: string | null;
};

/**
 * The ids of the Campaigns holding a Zone, read from a `ZONE_IN_USE`
 * refusal's `details.campaignIds`. Any other error, or a malformed shape,
 * gives none.
 */
export function zoneInUseCampaignIds(error: unknown): string[] {
	if (!isErrorResponse(error) || error.code !== "ZONE_IN_USE") {
		return [];
	}
	const { details } = error;
	if (
		!details ||
		Array.isArray(details) ||
		!Array.isArray(details.campaignIds)
	) {
		return [];
	}
	return details.campaignIds.filter(
		(id): id is string => typeof id === "string",
	);
}

/**
 * Names each blocking Campaign by reading them all in parallel. A Campaign
 * that can't be read keeps its id and gets a null name.
 */
export function resolveBlockingCampaigns(
	campaignIds: readonly string[],
	fetchCampaign: (
		id: string,
	) => Promise<BackendResponse<Pick<Campaign, "name">>>,
): Promise<BlockingCampaign[]> {
	return Promise.all(
		campaignIds.map(async (id) => {
			try {
				const response = await fetchCampaign(id);
				return { id, name: response.data?.name ?? null };
			} catch {
				return { id, name: null };
			}
		}),
	);
}
