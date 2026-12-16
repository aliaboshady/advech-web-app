import { createFileRoute, notFound } from "@tanstack/react-router";
import { getCampaign } from "@/features/campaigns/api/get-campaign";
import { CampaignStepFrame } from "@/features/campaigns/components/CampaignStepFrame";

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

function CampaignLayout() {
	return <CampaignStepFrame campaign={Route.useLoaderData()} />;
}
