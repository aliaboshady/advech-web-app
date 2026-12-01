import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import { PageLayout } from "@/components/PageLayout";
import { TableCard, TableCardToolbar } from "@/components/TableCard";
import { isPermissionDenied } from "@/features/access/is-permission-denied";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { QueueEmptyState } from "../../components/QueueEmptyState";
import { ADVERTISER_QUEUE_ALL } from "../advertiser-summary";
import { AdvertiserQueueFilter } from "../components/AdvertiserQueueFilter";
import { AdvertiserQueueTable } from "../components/AdvertiserQueueTable";
import {
	AdvertiserQueueError,
	useAdvertiserQueue,
} from "../use-advertiser-queue";

/** Advertisers waiting for Review, with search, sort and paging in the browser. */
export function AdvertiserQueuePage() {
	const { t, i18n } = useTranslation();
	const queue = useAdvertiserQueue();
	const errorMessage = describeQueueError(
		queue.error,
		i18n.language,
		t("admin.advertisers.loadError"),
	);
	// A result being replaced says nothing yet.
	const foundNothing = !queue.isLoading && queue.data?.meta?.total === 0;
	const emptyState = foundNothing ? (
		<QueueEmptyState
			isWholeList={
				queue.status === ADVERTISER_QUEUE_ALL && !queue.debouncedSearch.trim()
			}
			empty={{
				title: t("admin.advertisers.empty.title"),
				description: t("admin.advertisers.empty.description"),
			}}
			noMatch={{
				title: t("admin.advertisers.noMatch.title"),
				description: t("admin.advertisers.noMatch.description"),
			}}
		/>
	) : undefined;
	const showError = errorMessage !== null && !queue.isLoading;
	return (
		<PageLayout
			title={t("admin.advertisers.title")}
			description={t("admin.advertisers.description")}
			className="gap-section"
		>
			<TableCard>
				<TableCardToolbar>
					<AdvertiserQueueFilter
						search={queue.search}
						onSearchChange={queue.setSearch}
						status={queue.status}
						onStatusChange={queue.setStatus}
					/>
				</TableCardToolbar>
				{showError && errorMessage !== null ? (
					<LoadErrorState description={errorMessage} />
				) : (
					<AdvertiserQueueTable
						data={queue.data}
						page={queue.page}
						setPage={queue.setPage}
						limit={queue.limit}
						setLimit={queue.setLimit}
						sortBy={queue.sortBy}
						setSortBy={queue.setSortBy}
						sortType={queue.sortType}
						setSortType={queue.setSortType}
						loading={queue.isLoading}
						emptyState={emptyState}
					/>
				)}
			</TableCard>
		</PageLayout>
	);
}

function describeQueueError(
	error: AdvertiserQueueError,
	language: string,
	fallback: string,
): string | null {
	if (error === undefined) {
		return null;
	}
	if (!isErrorResponse(error)) {
		return fallback;
	}
	if (isPermissionDenied(error)) {
		return null;
	}
	return resolveErrorMessage(error, language);
}
