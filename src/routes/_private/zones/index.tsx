import { createFileRoute, useRouter } from "@tanstack/react-router";
import { listZones } from "@/features/zones/api/list-zones";
import { ZoneLibraryPage } from "@/features/zones/pages/ZoneLibraryPage";

export const Route = createFileRoute("/_private/zones/")({
	beforeLoad: async () => {
		const zonesResponse = await listZones();
		return {
			zones: zonesResponse.data ?? [],
			zonesError: zonesResponse.error ?? null,
		};
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { zones, zonesError } = Route.useRouteContext();
	const router = useRouter();
	return (
		<ZoneLibraryPage
			zones={zones}
			loadError={zonesError}
			reload={() => router.invalidate()}
		/>
	);
}
