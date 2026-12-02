import { createFileRoute } from "@tanstack/react-router";
import { adminHasNoRoles } from "@/features/access/admin-has-no-roles";
import { listAdvertisers } from "@/features/admin/advertisers/api/list-advertisers";
import { listDrivers } from "@/features/admin/drivers/api/list-drivers";
import { AdminHomePage } from "@/features/admin/pages/AdminHomePage";
import {
	type AdminHome,
	buildAdminHome,
	mayOpenQueue,
} from "@/features/admin-home/admin-home-data";
import { parseRange, type RangePreset } from "@/features/dashboard/date-range";

type HomeSearch = { range?: RangePreset };

export const Route = createFileRoute("/_private/admin/")({
	validateSearch: (search: Record<string, unknown>): HomeSearch => {
		const range = parseRange(search.range);
		return search.range === range ? { range } : {};
	},
	beforeLoad: async ({ context }): Promise<{ home: AdminHome | null }> => {
		const access = context.me?.access ?? null;
		// No Roles: the page shows the no-access screen, so ask for nothing.
		if (adminHasNoRoles(access)) return { home: { queues: [] } };
		const [advertisers, drivers] = await Promise.all([
			mayOpenQueue(access, "advertisers")
				? listAdvertisers("PENDING_REVIEW")
				: null,
			mayOpenQueue(access, "drivers")
				? listDrivers({ page: 1, limit: 1, status: "PENDING_REVIEW" })
				: null,
		]);
		if (advertisers?.error || drivers?.error) return { home: null };
		return { home: buildAdminHome({ access, advertisers, drivers }) };
	},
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
