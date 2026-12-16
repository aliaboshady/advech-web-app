import {
	createFileRoute,
	notFound,
	Outlet,
	useChildMatches,
} from "@tanstack/react-router";
import { getCampaign } from "@/features/campaigns/api/get-campaign";
import { campaignStepOfRoute } from "@/features/campaigns/campaign-steps";
import { CampaignStepLayout } from "@/features/campaigns/components/CampaignStepLayout";

export const Route = createFileRoute("/_private/campaigns/$id")({
	// A step never opens on a Campaign that may be out of date.
	loader: {
		handler: async ({ params }) => {
			const campaignResponse = await getCampaign(params.id);
			if (!campaignResponse.data) {
				throw notFound();
			}
			return campaignResponse.data;
		},
		staleReloadMode: "blocking",
	},
	component: CampaignLayout,
});

// The step frame lives here, not in each step, so the stepper stays mounted
// and its highlight glides between steps.
function CampaignLayout() {
	const campaign = Route.useLoaderData();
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
