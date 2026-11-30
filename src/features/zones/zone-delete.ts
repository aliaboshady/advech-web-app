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
	if (
		typeof error !== "object" ||
		error === null ||
		!("code" in error) ||
		error.code !== "ZONE_IN_USE" ||
		!("details" in error)
	) {
		return [];
	}
	const { details } = error;
	if (typeof details !== "object" || details === null) {
		return [];
	}
	if (Array.isArray(details) || !("campaignIds" in details)) {
		return [];
	}
	const { campaignIds } = details;
	if (!Array.isArray(campaignIds)) {
		return [];
	}
	return campaignIds.filter((id): id is string => typeof id === "string");
}

type CampaignNameResponse = {
	data?: { name: string } | null;
	error?: unknown;
};

/**
 * Names each blocking Campaign by reading them all in parallel. A Campaign
 * that can't be read keeps its id and gets a null name.
 */
export function resolveBlockingCampaigns(
	campaignIds: readonly string[],
	fetchCampaign: (id: string) => Promise<CampaignNameResponse>,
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
