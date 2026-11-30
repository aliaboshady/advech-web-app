import { createFileRoute } from "@tanstack/react-router";
import { getZone } from "@/features/zones/api/get-zone";
import { ZoneEditPage } from "@/features/zones/pages/ZoneEditPage";

export const Route = createFileRoute("/_private/zones/$id")({
	beforeLoad: async ({ params }) => {
		const zoneResponse = await getZone(params.id);
		return {
			zone: zoneResponse.data ?? null,
			zoneError: zoneResponse.error ?? null,
		};
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { zone, zoneError } = Route.useRouteContext();
	return <ZoneEditPage zone={zone} loadError={zoneError} />;
}
