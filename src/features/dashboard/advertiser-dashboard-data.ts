import {
	type CampaignWizardStep,
	stepForMissingCode,
} from "@/features/campaigns/review-gaps";
import type {
	Campaign,
	CampaignStatus,
	Money,
} from "@/features/campaigns/types";

/** The part of a list response the dashboard reads. */
type ListResult<T> = { data?: T[] | null; meta?: { total: number } };

export type AdvertiserDashboardInput = {
	/** Campaigns with status LIVE; only `meta.total` is read. */
	live: ListResult<Campaign>;
	recent: ListResult<Campaign>;
	/** NEEDS_CHANGES and DRAFT Campaigns. */
	needsAction: ListResult<Campaign>;
	zones: ListResult<unknown>;
};

export type RecentCampaign = {
	id: string;
	name: string;
	status: CampaignStatus;
	budget: { total: Money | null; daily: Money | null } | null;
};

export type ActionReason =
	| { kind: "needsChanges" }
	| { kind: "gaps"; steps: CampaignWizardStep[] };

export type ActionItem = {
	id: string;
	name: string;
	status: CampaignStatus;
	reason: ActionReason;
	/** The page that fixes it: Review for requested changes, else the first step with a gap. */
	step: CampaignWizardStep | "review";
};

export type AdvertiserDashboard = {
	liveCampaigns: number;
	zones: number;
	recent: RecentCampaign[];
	needsAction: ActionItem[];
};

function toActionItem(campaign: Campaign): ActionItem | null {
	if (campaign.status === "NEEDS_CHANGES") {
		return {
			id: campaign.id,
			name: campaign.name,
			status: campaign.status,
			reason: { kind: "needsChanges" },
			step: "review",
		};
	}
	if (campaign.status !== "DRAFT") return null;
	const steps = [
		...new Set(
			campaign.completeness.missing
				.map(stepForMissingCode)
				.filter((step): step is CampaignWizardStep => step !== null),
		),
	];
	if (steps.length === 0) return null;
	return {
		id: campaign.id,
		name: campaign.name,
		status: campaign.status,
		reason: { kind: "gaps", steps },
		step: steps[0],
	};
}

/** Real dashboard numbers, read from the Campaign and Zone list responses. */
export function buildAdvertiserDashboard(
	input: AdvertiserDashboardInput,
): AdvertiserDashboard {
	return {
		liveCampaigns: input.live.meta?.total ?? input.live.data?.length ?? 0,
		zones: input.zones.meta?.total ?? input.zones.data?.length ?? 0,
		recent: (input.recent.data ?? []).map((campaign) => ({
			id: campaign.id,
			name: campaign.name,
			status: campaign.status,
			budget: campaign.budget,
		})),
		needsAction: (input.needsAction.data ?? []).flatMap((campaign) => {
			const item = toActionItem(campaign);
			return item ? [item] : [];
		}),
	};
}
