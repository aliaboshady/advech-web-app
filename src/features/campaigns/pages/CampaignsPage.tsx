import { useRouter } from "@tanstack/react-router";
import { format } from "date-fns";
import { PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { DateRange } from "react-day-picker";
import { useTranslation } from "react-i18next";
import NoDataFound from "@/components/NoDataFound";
import { PageLayout } from "@/components/PageLayout";
import { TableCard, TableCardToolbar } from "@/components/TableCard";
import { Button } from "@/components/ui/button";
import { useGetPaginated } from "@/hooks/useGetPaginated";
import { pageWithinResults } from "@/lib/page-within-results";
import { listCampaigns } from "../api/list-campaigns";
import Filter from "../components/Filter";
import Table from "../components/Table";
import { listStatuses } from "../list-statuses";
import { Campaign, CampaignStatus, ListCampaignsPayload } from "../types";

const toCalendarDay = (date: Date) => format(date, "yyyy-MM-dd");

export function CampaignsPage() {
	const { t } = useTranslation();
	const router = useRouter();
	const [dateRange, setDateRange] = useState<DateRange>();
	const [statuses, setStatuses] = useState<CampaignStatus[]>([]);

	const {
		data,
		isLoading,
		page,
		setPage,
		limit,
		setLimit,
		search,
		setSearch,
		debouncedSearch,
		sortBy,
		setSortBy,
		sortType,
		setSortType,
		refetch,
	} = useGetPaginated<ListCampaignsPayload, Campaign[]>({
		request: listCampaigns,
		dependencies: [dateRange?.from, dateRange?.to, statuses],
		requestExtraPayload: () => ({
			// The filter keeps the Advertiser's own pick; an empty pick still
			// hides archived Campaigns.
			status: listStatuses(statuses),
			flightFrom: dateRange?.from && toCalendarDay(dateRange.from),
			flightTo: dateRange?.to && toCalendarDay(dateRange.to),
		}),
	});

	// A row leaving the list (for example a deleted draft) can leave the
	// current page past the end of the results.
	useEffect(() => {
		const next = pageWithinResults(page, data?.meta);
		if (next !== page) {
			setPage(next);
		}
	}, [data]);

	// A filter change can leave the current page past the end of the results.
	const changeDateRange = (range: DateRange) => {
		setPage(1);
		setDateRange(range);
	};
	const changeStatuses = (next: CampaignStatus[]) => {
		setPage(1);
		setStatuses(next);
	};

	const isFiltered = Boolean(
		debouncedSearch.trim() || dateRange?.from || statuses.length,
	);
	// An empty page is not an empty result (a deleted row can leave the page past
	// the end), and a result being replaced says nothing yet.
	const foundNothing = !isLoading && data?.meta?.total === 0;
	const hasNoCampaigns = foundNothing && !isFiltered;

	const createButton = (
		<Button
			onClick={async () => await router.navigate({ to: "/campaigns/new" })}
		>
			<PlusIcon />
			{t("campaigns.list.create")}
		</Button>
	);

	let emptyState: React.ReactNode;
	if (hasNoCampaigns) {
		emptyState = (
			<NoDataFound
				title={t("campaigns.list.empty.title")}
				description={t("campaigns.list.empty.description")}
				action={createButton}
			/>
		);
	} else if (foundNothing) {
		emptyState = (
			<NoDataFound
				title={t("campaigns.list.noMatch.title")}
				description={t("campaigns.list.noMatch.description")}
			/>
		);
	}

	return (
		<PageLayout
			title={t("sidebar.campaigns")}
			description={t("campaigns.list.description")}
			// The empty state carries the same action; one primary per view.
			actions={hasNoCampaigns ? undefined : createButton}
		>
			<TableCard>
				<TableCardToolbar>
					<Filter
						search={search}
						setSearch={setSearch}
						date={dateRange}
						setDate={changeDateRange}
						statuses={statuses}
						setStatuses={changeStatuses}
					/>
				</TableCardToolbar>
				<Table
					data={data}
					page={page}
					setPage={setPage}
					limit={limit}
					setLimit={setLimit}
					sortBy={sortBy}
					setSortBy={setSortBy}
					sortType={sortType}
					setSortType={setSortType}
					loading={isLoading}
					reload={refetch}
					emptyState={emptyState}
				/>
			</TableCard>
		</PageLayout>
	);
}
