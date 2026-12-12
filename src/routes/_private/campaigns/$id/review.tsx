import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CampaignReviewPage } from "@/features/campaigns/pages/CampaignReviewPage";

const campaignRoute = getRouteApi("/_private/campaigns/$id");

export const Route = createFileRoute("/_private/campaigns/$id/review")({
	component: RouteComponent,
});

function RouteComponent() {
	const campaign = campaignRoute.useLoaderData();
	return <CampaignReviewPage id={campaign.id} campaign={campaign} />;
}
