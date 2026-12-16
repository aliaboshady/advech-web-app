import { useRouter } from "@tanstack/react-router";
import { parseISO } from "date-fns";
import { PlusIcon } from "lucide-react";
import { DateRange } from "react-day-picker";
import { useTranslation } from "react-i18next";
import NoDataFound from "@/components/NoDataFound";
import { PageLayout } from "@/components/PageLayout";
import { TableCard, TableCardToolbar } from "@/components/TableCard";
import { Button } from "@/components/ui/button";
import { useGetPaginated } from "@/hooks/useGetPaginated";
import { useListSearch } from "@/hooks/useListSearch";
import { listCampaigns } from "../api/list-campaigns";
import Filter from "../components/Filter";
import Table from "../components/Table";
import {
	completesDateRange,
	DEFAULT_CAMPAIGN_LIST_SORT,
	parseCampaignListSearch,
	toCalendarDay,
} from "../list-search";
import { listStatuses } from "../list-statuses";
import { Campaign, CampaignStatus, ListCampaignsPayload } from "../types";

export function CampaignsPage() {
	const { t } = useTranslation();
	const router = useRouter();
	const url = useListSearch("/campaigns", parseCampaignListSearch);
	const { from, to, status: statuses = [] } = url.search;
	const dateRange: DateRange | undefined = from
		? { from: parseISO(from), to: to ? parseISO(to) : undefined }
		: undefined;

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
		sortType,
		setSort,
		refetch,
	} = useGetPaginated<ListCampaignsPayload, Campaign[]>({
		request: listCampaigns,
		list: url,
		initialSort: DEFAULT_CAMPAIGN_LIST_SORT,
		requestExtraPayload: () => ({
			// The filter keeps the Advertiser's own pick; an empty pick still
			// hides archived Campaigns.
			status: listStatuses(statuses),
			flightFrom: from,
			flightTo: to,
		}),
	});

	// A filter change can leave the current page past the end of the results.
	const changeDateRange = (range: DateRange | undefined) => {
		const next = {
			from: range?.from && toCalendarDay(range.from),
			to: range?.to && toCalendarDay(range.to),
		};
		url.write(
			{ ...next, page: undefined },
			{ replace: completesDateRange(url.search, next) },
		);
	};
	const changeStatuses = (next: CampaignStatus[]) => {
		url.write({ status: next, page: undefined });
	};

	const isFiltered = Boolean(debouncedSearch.trim() || from || statuses.length);
	// An empty page is not an empty result (a deleted row can leave the page past
	// the end), and a result being replaced says nothing yet.
	const foundNothing = !isLoading && data?.meta?.total === 0;
	const hasNoCampaigns = foundNothing && !isFiltered;

	const createButton = (
		<Button
			magnetic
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
					sortType={sortType}
					setSort={setSort}
					loading={isLoading}
					reload={refetch}
					emptyState={emptyState}
				/>
			</TableCard>
		</PageLayout>
	);
}
