import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CampaignCreativePage } from "@/features/campaigns/pages/CampaignCreativePage";

const campaignRoute = getRouteApi("/_private/campaigns/$id");

export const Route = createFileRoute("/_private/campaigns/$id/creative")({
	component: RouteComponent,
});

function RouteComponent() {
	const campaign = campaignRoute.useLoaderData();
	return <CampaignCreativePage id={campaign.id} campaign={campaign} />;
}
