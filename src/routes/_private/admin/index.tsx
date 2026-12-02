import { createFileRoute } from "@tanstack/react-router";
import { AdminHomePage } from "@/features/admin/pages/AdminHomePage";
import { loadAdminHome } from "@/features/admin-home/load-admin-home";
import { parseRange, type RangePreset } from "@/features/dashboard/date-range";

type HomeSearch = { range?: RangePreset };

export const Route = createFileRoute("/_private/admin/")({
	validateSearch: (search: Record<string, unknown>): HomeSearch => {
		const range = parseRange(search.range);
		return search.range === range ? { range } : {};
	},
	beforeLoad: async ({ context }) => ({
		home: await loadAdminHome(context.me?.access ?? null),
	}),
	component: AdminHomeRoute,
});

function AdminHomeRoute() {
	const { range } = Route.useSearch();
	const { home, me } = Route.useRouteContext();
	return (
		<AdminHomePage
			access={me?.access ?? null}
			range={parseRange(range)}
			data={home}
		/>
	);
}
