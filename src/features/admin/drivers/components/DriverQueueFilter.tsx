import { SearchIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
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
		<div className="flex w-full flex-col gap-2 @lg/pageLayout:flex-row">
			<TextInput
				className="w-full @lg/pageLayout:w-1/2"
				placeholder={t("admin.drivers.search")}
				value={search}
				setValue={onSearchChange}
				icon={<SearchIcon size={15} className="text-muted-foreground" />}
			/>
			<Dropdown
				items={statusItems}
				selected={status}
				setSelected={changeStatus}
				placeholder="admin.drivers.statuses.ALL"
				className="w-full @lg/pageLayout:w-1/4"
			/>
		</div>
	);
}
