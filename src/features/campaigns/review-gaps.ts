import { offersMove } from "./lifecycle-moves";
import type { CampaignStatus } from "./types";

export type CampaignWizardStep = "identity" | "targeting" | "creative";

export type MissingLabelKey =
	| "campaigns.review.missing.name"
	| "campaigns.review.missing.objective"
	| "campaigns.review.missing.flight"
	| "campaigns.review.missing.flightStartInPast"
	| "campaigns.review.missing.totalBudget"
	| "campaigns.review.missing.timeZone"
	| "campaigns.review.missing.dayparting"
	| "campaigns.review.missing.inclusionZone"
	| "campaigns.review.missing.creative"
	| "campaigns.review.missing.singleCreative";

export type MissingRequirementItem = {
	code: string;
	labelKey: MissingLabelKey | null;
	step: CampaignWizardStep | null;
	href: string | null;
};

/** Why Submit is off: the status does not allow it, or gaps remain. */
export type SubmitDisabledReason = "notEditable" | "hasGaps";

export type SubmitState =
	| { readonly isDisabled: false }
	| { readonly isDisabled: true; readonly reason: SubmitDisabledReason };

export type CampaignReviewGaps = {
	missing: MissingRequirementItem[];
	submit: SubmitState;
};

type Requirement = {
	step: CampaignWizardStep;
	labelKey: MissingLabelKey;
};

const REQUIREMENTS: Record<string, Requirement> = {
	name: { step: "identity", labelKey: "campaigns.review.missing.name" },
	objective: {
		step: "identity",
		labelKey: "campaigns.review.missing.objective",
	},
	flight: { step: "identity", labelKey: "campaigns.review.missing.flight" },
	// Only a refused Submission reports this; Completeness never does.
	flightStartInPast: {
		step: "identity",
		labelKey: "campaigns.review.missing.flightStartInPast",
	},
	totalBudget: {
		step: "identity",
		labelKey: "campaigns.review.missing.totalBudget",
	},
	timeZone: {
		step: "targeting",
		labelKey: "campaigns.review.missing.timeZone",
	},
	dayparting: {
		step: "targeting",
		labelKey: "campaigns.review.missing.dayparting",
	},
	inclusionZone: {
		step: "targeting",
		labelKey: "campaigns.review.missing.inclusionZone",
	},
	creative: { step: "creative", labelKey: "campaigns.review.missing.creative" },
	singleCreative: {
		step: "creative",
		labelKey: "campaigns.review.missing.singleCreative",
	},
};

/** The step that fills a gap, or `null` for a code no step is known to fill. */
export function stepForMissingCode(code: string): CampaignWizardStep | null {
	return REQUIREMENTS[code]?.step ?? null;
}

type BuildCampaignReviewGapsInput = {
	campaignId: string;
	status: CampaignStatus;
	/** Completeness gaps, or the gaps a refused Submission reported. */
	missing: readonly string[];
};

/**
 * Maps gaps to the wizard step that fills each one, and works out whether
 * Submit is on: only for a submittable status with no gaps left.
 */
export function buildCampaignReviewGaps(
	input: BuildCampaignReviewGapsInput,
): CampaignReviewGaps {
	return {
		missing: input.missing.map((code) => toMissingItem(input.campaignId, code)),
		submit: submitState(input.status, input.missing),
	};
}

function submitState(
	status: CampaignStatus,
	missing: readonly string[],
): SubmitState {
	if (!offersMove(status, "submit")) {
		return { isDisabled: true, reason: "notEditable" };
	}
	if (missing.length > 0) {
		return { isDisabled: true, reason: "hasGaps" };
	}
	return { isDisabled: false };
}

function toMissingItem(
	campaignId: string,
	code: string,
): MissingRequirementItem {
	const requirement = REQUIREMENTS[code];
	if (!requirement) {
		return { code, labelKey: null, step: null, href: null };
	}
	return {
		code,
		labelKey: requirement.labelKey,
		step: requirement.step,
		href: `/campaigns/${campaignId}/${requirement.step}`,
	};
}
