import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import DataTable, { Column } from "@/components/Table/DataTable";
import { formatDate } from "@/lib/utils";
import { BackendResponse, SortType } from "@/types";
import { AdminSummary, adminFullName } from "../admin-summary";
import { AdminRoleChips } from "./AdminRoleChips";

type AdminDirectoryTableProps = {
	readonly data?: BackendResponse<AdminSummary[]>;
	readonly page: number;
	readonly setPage: (page: number) => void;
	readonly limit: number;
	readonly setLimit: (limit: number) => void;
	readonly sortBy: string;
	readonly setSort: (sortBy: string, sortType: SortType) => void;
	readonly sortType: SortType;
	readonly loading: boolean;
	readonly emptyState?: React.ReactNode;
};

const DASH = "—";

/** The Admin directory's columns. Email and created date sort. */
export function AdminDirectoryTable({
	data,
	page,
	setPage,
	limit,
	setLimit,
	sortBy,
	setSort,
	sortType,
	loading,
	emptyState,
}: AdminDirectoryTableProps) {
	const { t } = useTranslation();
	const columns: Column[] = [
		{
			header: () => t("admin.admins.columns.name"),
			value: (admin: AdminSummary) => (
				<Link
					to="/admin/admins/$userId"
					params={{ userId: admin.id }}
					className="hover:underline focus-visible:underline"
				>
					{adminFullName(admin) ?? admin.email ?? t("admin.admins.unnamed")}
				</Link>
			),
		},
		{
			header: () => t("admin.admins.columns.email"),
			sortKey: "email",
			value: (admin: AdminSummary) => (
				<span dir="ltr">{admin.email ?? DASH}</span>
			),
		},
		{
			header: () => t("admin.admins.columns.state"),
			value: (admin: AdminSummary) => (
				<StatusBadge kind="admin" status={admin.state} />
			),
		},
		{
			header: () => t("admin.admins.columns.roles"),
			value: (admin: AdminSummary) => <AdminRoleChips admin={admin} />,
		},
		{
			header: () => t("admin.admins.columns.createdAt"),
			sortKey: "createdAt",
			value: (admin: AdminSummary) => (
				<bdi dir="ltr">{formatDate(admin.createdAt) || DASH}</bdi>
			),
		},
	];
	return (
		<DataTable
			className="rounded-none border-0"
			items={data?.data ?? []}
			columns={columns}
			paginationMeta={data?.meta}
			page={page}
			setPage={setPage}
			setItemsPerPage={setLimit}
			itemsPerPage={limit}
			sortBy={sortBy}
			setSort={setSort}
			sortType={sortType}
			loading={loading}
			emptyState={emptyState}
		/>
	);
}
