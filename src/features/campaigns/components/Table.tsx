import { PencilLineIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import DataTable, { Column } from "@/components/Table/DataTable";
import { DropdownAction } from "@/components/Table/DropdownActions";
import { BackendResponse, SortType } from "@/types";
import { formatMoney } from "../format-money";
import { Campaign } from "../types";
import { useCampaignListMoves } from "../use-campaign-list-moves";

type Props = {
	data?: BackendResponse<Campaign[]>;
	setPage?: (val: number) => void;
	page?: number;
	setLimit?: (val: number) => void;
	limit?: number;
	sortBy?: string;
	setSortBy?: (val: string) => void;
	sortType?: SortType;
	setSortType?: (val: SortType) => void;
	loading?: boolean;
	/** Shown instead of the rows when there are none. */
	emptyState?: React.ReactNode;
	/** Reloads the current page after a lifecycle move or a stale refusal. */
	reload?: () => void;
};

const Table = ({
	data,
	page = 1,
	setPage,
	limit = 10,
	setLimit,
	sortBy,
	setSortBy,
	sortType,
	setSortType,
	loading,
	emptyState,
	reload = () => {},
}: Props) => {
	const { t, i18n } = useTranslation();
	const lifecycleMoves = useCampaignListMoves(reload);
	const items = data?.data ?? [];

	const columns: Column[] = [
		{
			header: () => t("dashboard.table.campaignName"),
			value: (campaign: Campaign) => campaign.name,
			sortKey: "name",
		},
		{
			header: () => t("dashboard.table.status"),
			value: (campaign: Campaign) => (
				<StatusBadge kind="campaign" status={campaign.status} />
			),
		},
		{
			header: () => t("campaigns.table.objective"),
			value: (campaign: Campaign) => campaign.objective.name,
		},
		{
			header: () => t("campaigns.table.flight"),
			value: (campaign: Campaign) =>
				campaign.flight?.startDate && campaign.flight.endDate
					? `${campaign.flight.startDate} → ${campaign.flight.endDate}`
					: "—",
			sortKey: "startDate",
		},
		{
			header: () => t("dashboard.table.budget"),
			value: (campaign: Campaign) =>
				formatMoney(campaign.budget?.total, i18n.language),
		},
	];

	const dropdownActions: DropdownAction<Campaign>[] = [
		{
			label: t("common.edit"),
			icon: <PencilLineIcon className="text-muted-foreground" />,
			href: (campaign?: Campaign) => `/campaigns/${campaign?.id}/identity`,
		},
		...lifecycleMoves,
	];

	return (
		<DataTable
			className="rounded-none border-0"
			items={items}
			columns={columns}
			paginationMeta={data?.meta}
			page={page}
			setPage={setPage}
			setItemsPerPage={setLimit}
			itemsPerPage={limit}
			dropdownActions={dropdownActions}
			sortBy={sortBy}
			setSortBy={setSortBy}
			sortType={sortType}
			setSortType={setSortType}
			loading={loading}
			emptyState={emptyState}
		/>
	);
};

export default Table;
