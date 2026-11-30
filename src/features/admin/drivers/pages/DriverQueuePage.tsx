import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import { PageLayout } from "@/components/PageLayout";
import { TableCard, TableCardToolbar } from "@/components/TableCard";
import { isPermissionDenied } from "@/features/access/is-permission-denied";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { ErrorResponse } from "@/types";
import { DriverQueueFilter } from "../components/DriverQueueFilter";
import { DriverQueueTable } from "../components/DriverQueueTable";
import { useDriverQueue } from "../use-driver-queue";

/** Drivers waiting for Review, paged, searched and sorted by the backend. */
export function DriverQueuePage() {
	const { t, i18n } = useTranslation();
	const queue = useDriverQueue();
	const errorMessage = describeQueueError(
		queue.error,
		i18n.language,
		t("admin.drivers.loadError"),
	);
	const showError = errorMessage !== null && !queue.isLoading;
	return (
		<PageLayout
			title={t("admin.drivers.title")}
			description={t("admin.drivers.description")}
			className="gap-section"
		>
			<TableCard>
				<TableCardToolbar>
					<DriverQueueFilter
						search={queue.search}
						onSearchChange={queue.setSearch}
						status={queue.status}
						onStatusChange={queue.setStatus}
					/>
				</TableCardToolbar>
				{showError ? (
					<LoadErrorState description={errorMessage} />
				) : (
					<DriverQueueTable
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
					/>
				)}
			</TableCard>
		</PageLayout>
	);
}

function describeQueueError(
	error: Error | ErrorResponse | undefined,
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
