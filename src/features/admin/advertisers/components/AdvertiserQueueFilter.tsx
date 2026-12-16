import { useTranslation } from "react-i18next";
import { FilterField } from "@/components/FilterField";
import Dropdown from "@/components/inputs/Dropdown";
import { SearchField } from "@/components/inputs/SearchField";
import { Item } from "@/types";
import {
	ADVERTISER_QUEUE_ALL,
	ADVERTISER_STATUSES,
	AdvertiserQueueStatusFilter,
} from "../advertiser-summary";

const statusItems: Item[] = [
	{
		value: ADVERTISER_QUEUE_ALL,
		label: "admin.advertisers.statuses.ALL",
	},
	...ADVERTISER_STATUSES.map((status) => ({
		value: status,
		label: `admin.advertisers.statuses.${status}`,
	})),
];

type AdvertiserQueueFilterProps = {
	readonly search: string;
	readonly onSearchChange: (search: string) => void;
	readonly status: AdvertiserQueueStatusFilter;
	readonly onStatusChange: (status: AdvertiserQueueStatusFilter) => void;
};

function isQueueStatus(value: string): value is AdvertiserQueueStatusFilter {
	if (value === ADVERTISER_QUEUE_ALL) {
		return true;
	}
	return (ADVERTISER_STATUSES as readonly string[]).includes(value);
}

/** Status filter and search for the Advertiser review queue. */
export function AdvertiserQueueFilter({
	search,
	onSearchChange,
	status,
	onStatusChange,
}: AdvertiserQueueFilterProps) {
	const { t } = useTranslation();
	const changeStatus = (value: string): void => {
		if (isQueueStatus(value)) {
			onStatusChange(value);
		}
	};
	return (
		<div className="grid w-full grid-cols-1 gap-stack @lg/pageLayout:grid-cols-4">
			<FilterField
				label={t("admin.advertisers.filters.search")}
				className="@lg/pageLayout:col-span-2"
			>
				<SearchField
					placeholder={t("admin.advertisers.search")}
					value={search}
					setValue={onSearchChange}
				/>
			</FilterField>
			<FilterField label={t("admin.advertisers.filters.status")}>
				<Dropdown
					items={statusItems}
					selected={status}
					setSelected={changeStatus}
					placeholder="admin.advertisers.statuses.ALL"
					className="w-full text-sm"
				/>
			</FilterField>
		</div>
	);
}
