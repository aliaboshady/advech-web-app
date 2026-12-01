import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import DataTable, { Column } from "@/components/Table/DataTable";
import { isProminentQueueRow } from "@/features/admin/advertisers/queue-row-emphasis";
import { formatDate } from "@/lib/utils";
import { BackendResponse, SortType } from "@/types";
import { DriverSummary } from "../driver-summary";

type DriverQueueTableProps = {
	readonly data?: BackendResponse<DriverSummary[]>;
	readonly page: number;
	readonly setPage: (page: number) => void;
	readonly limit: number;
	readonly setLimit: (limit: number) => void;
	readonly sortBy: string;
	readonly setSortBy: (sortBy: string) => void;
	readonly sortType: SortType;
	readonly setSortType: (sortType: SortType) => void;
	readonly loading: boolean;
	readonly emptyState?: React.ReactNode;
};

const DASH = "—";

function nonBlank(value: string | null): string | null {
	const trimmed = value?.trim() ?? "";
	return trimmed.length > 0 ? trimmed : null;
}

function displayText(value: string | null): string {
	return nonBlank(value) ?? DASH;
}

function fullName(driver: DriverSummary): string | null {
	const parts = [nonBlank(driver.firstName), nonBlank(driver.lastName)].filter(
		(part) => part !== null,
	);
	return parts.length > 0 ? parts.join(" ") : null;
}

function displayLocation(driver: DriverSummary): string {
	const parts = [nonBlank(driver.governorate), nonBlank(driver.city)].filter(
		(part) => part !== null,
	);
	return parts.length > 0 ? parts.join(", ") : DASH;
}

function displayUpdatedAt(updatedAt: string): string {
	const formatted = formatDate(updatedAt);
	if (formatted.length === 0 || formatted === "Invalid DateTime") {
		return DASH;
	}
	return formatted;
}

/** The five columns of the Driver review queue. Only last updated sorts. */
export function DriverQueueTable({
	data,
	page,
	setPage,
	limit,
	setLimit,
	sortBy,
	setSortBy,
	sortType,
	setSortType,
	loading,
	emptyState,
}: DriverQueueTableProps) {
	const { t } = useTranslation();
	const columns: Column[] = [
		{
			header: () => t("admin.drivers.columns.name"),
			value: (driver: DriverSummary) => (
				<Link
					to="/admin/drivers/$id"
					params={{ id: driver.id }}
					className="hover:underline focus-visible:underline"
				>
					{fullName(driver) ?? t("admin.drivers.unnamed")}
				</Link>
			),
		},
		{
			header: () => t("admin.drivers.columns.phone"),
			value: (driver: DriverSummary) => (
				<span dir="ltr">{displayText(driver.phone)}</span>
			),
		},
		{
			header: () => t("admin.drivers.columns.location"),
			value: displayLocation,
		},
		{
			header: () => t("admin.drivers.columns.status"),
			value: (driver: DriverSummary) => (
				<StatusBadge kind="driver" status={driver.status} />
			),
		},
		{
			header: () => t("admin.drivers.columns.updatedAt"),
			sortKey: "updatedAt",
			value: (driver: DriverSummary) => displayUpdatedAt(driver.updatedAt),
		},
	];
	return (
		<DataTable
			className="rounded-none border-0"
			rowClassName={(driver: DriverSummary) =>
				isProminentQueueRow(driver.status)
					? "bg-info-soft/40 hover:bg-info-soft/60 [&>td:first-child]:border-s-2 [&>td:first-child]:border-info"
					: undefined
			}
			items={data?.data ?? []}
			columns={columns}
			paginationMeta={data?.meta}
			page={page}
			setPage={setPage}
			setItemsPerPage={setLimit}
			itemsPerPage={limit}
			sortBy={sortBy}
			setSortBy={setSortBy}
			sortType={sortType}
			setSortType={setSortType}
			loading={loading}
			emptyState={emptyState}
		/>
	);
}
