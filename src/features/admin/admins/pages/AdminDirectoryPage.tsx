import { Link, useRouteContext } from "@tanstack/react-router";
import { UserPlusIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import { PageLayout } from "@/components/PageLayout";
import { TableCard, TableCardToolbar } from "@/components/TableCard";
import { Button } from "@/components/ui/button";
import { mayAdmin } from "@/features/access/may-admin";
import { QueueEmptyState } from "../../components/QueueEmptyState";
import { ADMIN_STATE_ALL } from "../admin-summary";
import { sentAdminSearch } from "../build-admin-list-query";
import { AdminDirectoryFilter } from "../components/AdminDirectoryFilter";
import { AdminDirectoryTable } from "../components/AdminDirectoryTable";
import { describeRequestError } from "../describe-request-error";
import { useAdminDirectory } from "../use-admin-directory";

/** Every Admin, including invited and suspended ones. */
export function AdminDirectoryPage() {
	const { t, i18n } = useTranslation();
	const { me } = useRouteContext({ from: "__root__" });
	const directory = useAdminDirectory();
	const errorMessage = describeRequestError(
		directory.error,
		i18n.language,
		t("admin.admins.loadError"),
	);
	// A result being replaced says nothing yet.
	const foundNothing =
		!directory.isLoading && directory.data?.meta?.total === 0;
	const emptyState = foundNothing ? (
		<QueueEmptyState
			isWholeList={
				directory.state === ADMIN_STATE_ALL &&
				!sentAdminSearch(directory.debouncedSearch)
			}
			empty={{
				title: t("admin.admins.empty.title"),
				description: t("admin.admins.empty.description"),
			}}
			noMatch={{
				title: t("admin.admins.noMatch.title"),
				description: t("admin.admins.noMatch.description"),
			}}
		/>
	) : undefined;
	const showError = errorMessage !== null && !directory.isLoading;
	return (
		<PageLayout
			title={t("admin.admins.title")}
			description={t("admin.admins.description")}
			className="gap-section"
			actions={
				mayAdmin(me?.access ?? null, "admins:invite") ? (
					<Button asChild variant="secondary">
						<Link to="/admin/invites">
							<UserPlusIcon aria-hidden="true" />
							{t("admin.admins.invite")}
						</Link>
					</Button>
				) : undefined
			}
		>
			<TableCard>
				<TableCardToolbar>
					<AdminDirectoryFilter
						search={directory.search}
						onSearchChange={directory.setSearch}
						state={directory.state}
						onStateChange={directory.setState}
					/>
				</TableCardToolbar>
				{showError ? (
					<LoadErrorState description={errorMessage} />
				) : (
					<AdminDirectoryTable
						data={directory.data}
						page={directory.page}
						setPage={directory.setPage}
						limit={directory.limit}
						setLimit={directory.setLimit}
						sortBy={directory.sortBy}
						setSort={directory.setSort}
						sortType={directory.sortType}
						loading={directory.isLoading}
						emptyState={emptyState}
					/>
				)}
			</TableCard>
		</PageLayout>
	);
}
