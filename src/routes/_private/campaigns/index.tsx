import { createFileRoute } from "@tanstack/react-router";
import { parseCampaignListSearch } from "@/features/campaigns/list-search";
import { CampaignsPage } from "@/features/campaigns/pages/CampaignsPage";

export const Route = createFileRoute("/_private/campaigns/")({
	validateSearch: parseCampaignListSearch,
	component: RouteComponent,
});

function RouteComponent() {
	return <CampaignsPage />;
}
