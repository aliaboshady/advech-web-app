import { type CampaignWizardStep, stepForMissingCode } from "./review-gaps";

export type CampaignStep = CampaignWizardStep | "review";

export type CampaignStepState = "done" | "current" | "has-gaps" | "locked";

const STEPS: readonly CampaignStep[] = [
	"identity",
	"targeting",
	"creative",
	"review",
];

type Input = {
	current: CampaignStep;
	/** Completeness gaps. Left out before the Campaign is first saved. */
	missing?: readonly string[];
};

/**
 * The state of each step of the Campaign flow. Gaps are matched to steps the
 * same way as on the Review step; Review has gaps while anything is missing.
 */
export function getCampaignSteps({ current, missing }: Input) {
	return STEPS.map((step) => ({
		step,
		state: stateOf(step, current, missing),
	}));
}

function stateOf(
	step: CampaignStep,
	current: CampaignStep,
	missing: readonly string[] | undefined,
): CampaignStepState {
	if (step === current) {
		return "current";
	}
	if (!missing) {
		return "locked";
	}
	const hasGaps =
		step === "review"
			? missing.length > 0
			: missing.some((code) => stepForMissingCode(code) === step);
	return hasGaps ? "has-gaps" : "done";
}
