import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { CampaignTargetingPage } from "@/features/campaigns/pages/CampaignTargetingPage";
import { getLookupOptions } from "@/features/lookups/api/get-lookup-options";
import { listZones } from "@/features/zones/api/list-zones";

const campaignRoute = getRouteApi("/_private/campaigns/$id");

export const Route = createFileRoute("/_private/campaigns/$id/targeting")({
	loader: {
		handler: async () => {
			const [lookupsResponse, zonesResponse] = await Promise.all([
				getLookupOptions(),
				listZones(),
			]);
			return {
				lookups: lookupsResponse.data,
				zones: zonesResponse.data ?? [],
			};
		},
		staleReloadMode: "blocking",
	},
	component: RouteComponent,
});

function RouteComponent() {
	const campaign = campaignRoute.useLoaderData();
	const { lookups, zones } = Route.useLoaderData();
	return (
		<CampaignTargetingPage
			id={campaign.id}
			campaign={campaign}
			timeZones={lookups?.timeZones ?? []}
			schedulePresets={lookups?.schedulePresets ?? []}
			interests={lookups?.interests ?? []}
			venueTypes={lookups?.venueTypes ?? []}
			zones={zones}
		/>
	);
}
