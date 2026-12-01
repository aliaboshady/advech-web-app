import { SearchIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { FilterField } from "@/components/FilterField";
import Dropdown from "@/components/inputs/Dropdown";
import TextInput from "@/components/inputs/TextInput";
import { Item } from "@/types";
import {
	DRIVER_QUEUE_ALL,
	DRIVER_STATUSES,
	DriverQueueStatusFilter,
} from "../driver-summary";

const statusItems: Item[] = [
	{ value: DRIVER_QUEUE_ALL, label: "admin.drivers.statuses.ALL" },
	...DRIVER_STATUSES.map((status) => ({
		value: status,
		label: `admin.drivers.statuses.${status}`,
	})),
];

type DriverQueueFilterProps = {
	readonly search: string;
	readonly onSearchChange: (search: string) => void;
	readonly status: DriverQueueStatusFilter;
	readonly onStatusChange: (status: DriverQueueStatusFilter) => void;
};

function isQueueStatus(value: string): value is DriverQueueStatusFilter {
	if (value === DRIVER_QUEUE_ALL) {
		return true;
	}
	return (DRIVER_STATUSES as readonly string[]).includes(value);
}

/** Status filter and search for the Driver review queue. */
export function DriverQueueFilter({
	search,
	onSearchChange,
	status,
	onStatusChange,
}: DriverQueueFilterProps) {
	const { t } = useTranslation();
	const changeStatus = (value: string): void => {
		if (isQueueStatus(value)) {
			onStatusChange(value);
		}
	};
	return (
		<div className="grid w-full grid-cols-1 gap-stack @lg/pageLayout:grid-cols-4">
			<FilterField
				label={t("admin.drivers.filters.search")}
				className="@lg/pageLayout:col-span-2"
			>
				<TextInput
					placeholder={t("admin.drivers.search")}
					value={search}
					setValue={onSearchChange}
					icon={<SearchIcon size={15} className="text-muted-foreground" />}
				/>
			</FilterField>
			<FilterField label={t("admin.drivers.filters.status")}>
				<Dropdown
					items={statusItems}
					selected={status}
					setSelected={changeStatus}
					placeholder="admin.drivers.statuses.ALL"
					className="w-full text-sm"
				/>
			</FilterField>
		</div>
	);
}
