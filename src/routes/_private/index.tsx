import { createFileRoute } from "@tanstack/react-router";
import { listCampaigns } from "@/features/campaigns/api/list-campaigns";
import { listStatuses } from "@/features/campaigns/list-statuses";
import { buildAdvertiserDashboard } from "@/features/dashboard/advertiser-dashboard-data";
import { parseRange, type RangePreset } from "@/features/dashboard/date-range";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { sessionKey } from "@/features/users/session-key";
import { listZones } from "@/features/zones/api/list-zones";

type DashboardSearch = { range?: RangePreset };

/** The most Campaigns scanned for ones that need action. */
const NEEDS_ACTION_SCAN = 50;

export const Route = createFileRoute("/_private/")({
	validateSearch: (search: Record<string, unknown>): DashboardSearch => {
		const range = parseRange(search.range);
		return search.range === range ? { range } : {};
	},
	loaderDeps: () => ({ session: sessionKey() }),
	loader: async () => {
		const [live, recent, needsAction, zones] = await Promise.all([
			listCampaigns({ page: 1, limit: 1, status: ["LIVE"] }),
			listCampaigns({
				page: 1,
				limit: 5,
				status: listStatuses([]),
				orderBy: "createdAt",
				orderType: "desc",
			}),
			listCampaigns({
				page: 1,
				limit: NEEDS_ACTION_SCAN,
				status: ["NEEDS_CHANGES", "DRAFT"],
				orderBy: "updatedAt",
				orderType: "desc",
			}),
			listZones(),
		]);
		if (live.error || recent.error || needsAction.error || zones.error) {
			return { data: null };
		}
		return {
			data: buildAdvertiserDashboard({ live, recent, needsAction, zones }),
		};
	},
	component: Home,
});

function Home() {
	const { range } = Route.useSearch();
	const { data } = Route.useLoaderData();
	return <DashboardPage range={parseRange(range)} data={data} />;
}
