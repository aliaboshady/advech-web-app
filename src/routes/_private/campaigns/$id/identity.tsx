import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CampaignIdentityPage } from "@/features/campaigns/pages/CampaignIdentityPage";
import { getLookupOptions } from "@/features/lookups/api/get-lookup-options";

const campaignRoute = getRouteApi("/_private/campaigns/$id");

export const Route = createFileRoute("/_private/campaigns/$id/identity")({
	loader: {
		handler: async () => {
			const lookupsResponse = await getLookupOptions();
			return { lookups: lookupsResponse.data };
		},
		staleReloadMode: "blocking",
	},
	component: RouteComponent,
});

function RouteComponent() {
	const campaign = campaignRoute.useLoaderData();
	const { lookups } = Route.useLoaderData();
	return (
		<CampaignIdentityPage
			id={campaign.id}
			objectives={lookups?.objectives ?? []}
			currencies={lookups?.currencies ?? []}
			campaign={campaign}
		/>
	);
}
