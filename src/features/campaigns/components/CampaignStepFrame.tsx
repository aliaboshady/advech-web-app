import { Outlet, useChildMatches } from "@tanstack/react-router";
import { campaignStepOfRoute } from "../campaign-steps";
import type { Campaign } from "../types";
import { CampaignStepLayout } from "./CampaignStepLayout";

/**
 * The `$id` route's body: the step frame around the open step's outlet. It
 * lives in the parent route, not in each step, so the stepper stays mounted
 * and its highlight glides between steps. A child that is not a step renders
 * bare.
 */
export function CampaignStepFrame({ campaign }: { campaign: Campaign }) {
	const step = useChildMatches({
		select: (matches) => campaignStepOfRoute(matches[0]?.routeId),
	});
	if (!step) {
		return <Outlet />;
	}
	return (
		<CampaignStepLayout campaign={campaign} step={step}>
			<Outlet />
		</CampaignStepLayout>
	);
}
