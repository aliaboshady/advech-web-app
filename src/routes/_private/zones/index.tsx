import { createFileRoute, useRouter } from "@tanstack/react-router";
import { listZones } from "@/features/zones/api/list-zones";
import { parseZoneLibrarySearch } from "@/features/zones/list-search";
import { ZoneLibraryPage } from "@/features/zones/pages/ZoneLibraryPage";

export const Route = createFileRoute("/_private/zones/")({
	validateSearch: parseZoneLibrarySearch,
	// A loader, not `beforeLoad`: the search in the URL filters in the browser,
	// so changing it must not fetch the library again.
	shouldReload: false,
	gcTime: 0,
	loader: async () => {
		const zonesResponse = await listZones();
		return {
			zones: zonesResponse.data ?? [],
			zonesError: zonesResponse.error ?? null,
		};
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { zones, zonesError } = Route.useLoaderData();
	const router = useRouter();
	return (
		<ZoneLibraryPage
			zones={zones}
			loadError={zonesError}
			reload={() => router.invalidate()}
		/>
	);
}
