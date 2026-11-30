import { CAMPAIGN_STATUSES, CampaignStatus } from "./types";

const UNARCHIVED_STATUSES: readonly CampaignStatus[] = CAMPAIGN_STATUSES.filter(
	(status) => status !== "ARCHIVED",
);

/**
 * Statuses the campaigns list asks for. With nothing picked, archived
 * Campaigns are left out (the backend does not hide them itself); a picked
 * selection is sent exactly as chosen.
 */
export const listStatuses = (
	selected: readonly CampaignStatus[],
): CampaignStatus[] =>
	selected.length === 0 ? [...UNARCHIVED_STATUSES] : [...selected];
