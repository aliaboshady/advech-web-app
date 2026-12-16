import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import NoDataFound from "@/components/NoDataFound";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import Pagination from "@/components/Table/Pagination";
import { Button } from "@/components/ui/button";
import { Skeleton, skeletonHandoff } from "@/components/ui/skeleton";
import { FormPanel } from "@/features/campaigns/components/Forms/FormPanel";
import { resolveErrorMessage } from "@/lib/error-messages";
import { cn, isErrorResponse } from "@/lib/utils";
import { documentName } from "../document-name";
import { displayTime } from "../driver-display";
import {
	DocumentDisplayName,
	documentDisplayName,
} from "../driver-review-rules";
import { DriverReview } from "../review-history";
import { ReviewHistory, useReviewHistory } from "../use-review-history";
import { ReasonsAndNote } from "./ReasonsAndNote";

type DriverReviewHistoryProps = {
	readonly driverId: string;
	/** Names of the Documents on the Driver's checklist, by key. */
	readonly documentNames: ReadonlyMap<string, DocumentDisplayName>;
};

/** Every past Review of the Driver, newest first, a page at a time. */
export function DriverReviewHistory({
	driverId,
	documentNames,
}: DriverReviewHistoryProps) {
	const { t } = useTranslation();
	const history = useReviewHistory(driverId);
	const { meta, page, setPage } = history;
	return (
		<FormPanel
			title={t("admin.drivers.history.title")}
			description={t("admin.drivers.history.description")}
		>
			<HistoryContent history={history} documentNames={documentNames} />
			{meta && meta.totalPages > 1 ? (
				<Pagination
					currentPage={page}
					setPage={setPage}
					paginationMeta={meta}
				/>
			) : null}
		</FormPanel>
	);
}

function HistoryContent({
	history,
	documentNames,
}: {
	readonly history: ReviewHistory;
	readonly documentNames: ReadonlyMap<string, DocumentDisplayName>;
}) {
	const { t, i18n } = useTranslation();
	if (history.isLoading) {
		return (
			<div role="status" aria-busy="true" className="flex flex-col gap-stack">
				<span className="sr-only">{t("admin.drivers.history.loading")}</span>
				<Skeleton aria-hidden="true" className="h-24 w-full" />
				<Skeleton aria-hidden="true" className="h-24 w-full" />
			</div>
		);
	}
	if (history.error) {
		return (
			<LoadErrorState
				description={
					isErrorResponse(history.error)
						? resolveErrorMessage(history.error, i18n.language)
						: t("admin.drivers.history.loadError")
				}
				action={
					<Button type="button" variant="secondary" onClick={history.retry}>
						{t("admin.drivers.history.retry")}
					</Button>
				}
			/>
		);
	}
	if (history.reviews.length === 0) {
		return (
			<NoDataFound
				title={t("admin.drivers.history.emptyTitle")}
				description={t("admin.drivers.history.emptyDescription")}
			/>
		);
	}
	return (
		<ol className={cn("flex flex-col gap-stack", skeletonHandoff)}>
			{history.reviews.map((review) => (
				<ReviewEntry
					key={review.id}
					review={review}
					documentNames={documentNames}
				/>
			))}
		</ol>
	);
}

function ReviewEntry({
	review,
	documentNames,
}: {
	readonly review: DriverReview;
	readonly documentNames: ReadonlyMap<string, DocumentDisplayName>;
}) {
	const { t } = useTranslation();
	const headingId = `driver-review-${review.id}`;
	const submitter = review.submittedBy.name?.trim();
	return (
		<li
			aria-labelledby={headingId}
			className="flex flex-col gap-stack rounded-lg border border-border p-4"
		>
			<div className="flex flex-col gap-1">
				<h3 id={headingId} className="font-medium text-body-md">
					<time dateTime={review.submittedAt}>
						{displayTime(review.submittedAt)}
					</time>
				</h3>
				<p className="wrap-break-word text-body-md text-muted-foreground">
					{submitter
						? t("admin.drivers.history.submittedBy", { name: submitter })
						: t("admin.drivers.history.unknownAdmin")}
				</p>
			</div>
			<ul className="flex flex-col divide-y divide-border border-t border-border">
				{review.decisions.map((decision) => (
					<li
						key={decision.documentTypeKey}
						className="flex flex-col gap-2 py-3 last:pb-0"
					>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<span className="wrap-break-word min-w-0 text-body-md">
								{documentName(
									documentNames.get(decision.documentTypeKey) ??
										documentDisplayName({
											key: decision.documentTypeKey,
											name: "",
										}),
									t,
								)}
							</span>
							<StatusBadge kind="document" status={decision.decision} />
						</div>
						<ReasonsAndNote rejection={decision} />
					</li>
				))}
			</ul>
		</li>
	);
}
