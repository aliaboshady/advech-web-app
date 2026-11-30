import { CheckIcon, XIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { FormSectionCard } from "@/components/FormSectionCard";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { Button } from "@/components/ui/button";
import { DocumentDecision } from "../api/review-driver-document";
import { documentName } from "../document-name";
import { OfferedDocument } from "../driver-review-rules";
import { DocumentReview } from "../use-document-review";
import { DriverDocumentContent } from "./DriverDocumentContent";
import { DriverFact, displayTime } from "./DriverFact";
import { DriverWarning } from "./DriverWarning";
import { RejectDocumentDialog } from "./RejectDocumentDialog";

type DriverDocumentListProps = {
	readonly documents: readonly OfferedDocument[];
	readonly changesRequested: boolean;
	readonly review: DocumentReview;
	/** A Driver action is sending, so no Document decision may start. */
	readonly isOtherDecisionPending: boolean;
};

/** Every Document on the checklist, submitted or not, with its review buttons. */
export function DriverDocumentList({
	documents,
	changesRequested,
	review,
	isOtherDecisionPending,
}: DriverDocumentListProps) {
	const { t } = useTranslation();
	const documentBeingRejected = documents.find(
		(entry) => entry.document.key === review.rejectingKey,
	);
	return (
		<FormSectionCard
			title={t("admin.drivers.detail.documents")}
			description={t("admin.drivers.detail.documentsDescription")}
		>
			{changesRequested ? (
				<div className="@md/formSection:col-span-2">
					<DriverWarning>
						{t("admin.drivers.detail.changesRequested")}
					</DriverWarning>
				</div>
			) : null}
			{review.error ? (
				<p
					role="alert"
					className="rounded-md bg-destructive-soft p-3 text-body-md text-destructive-soft-foreground @md/formSection:col-span-2"
				>
					{review.error}
				</p>
			) : null}
			{documents.length === 0 ? (
				<p className="text-body-md text-muted-foreground @md/formSection:col-span-2">
					{t("admin.drivers.detail.noDocuments")}
				</p>
			) : (
				<ul className="flex flex-col gap-stack @md/formSection:col-span-2">
					{documents.map((entry) => (
						<DriverDocumentItem
							key={entry.document.key}
							entry={entry}
							review={review}
							isOtherDecisionPending={isOtherDecisionPending}
						/>
					))}
				</ul>
			)}
			{documentBeingRejected ? (
				<RejectDocumentDialog
					key={review.rejectingKey}
					documentName={documentName(documentBeingRejected.displayName, t)}
					isSubmitting={review.pending !== null}
					onClose={review.cancelReject}
					onSubmit={async (reason) => {
						await review.reject(documentBeingRejected.document.key, reason);
					}}
				/>
			) : null}
		</FormSectionCard>
	);
}

function DriverDocumentItem({
	entry,
	review,
	isOtherDecisionPending,
}: {
	readonly entry: OfferedDocument;
	readonly review: DocumentReview;
	readonly isOtherDecisionPending: boolean;
}) {
	const { t } = useTranslation();
	const { document } = entry;
	const name = documentName(entry.displayName, t);
	const headingId = `driver-document-${document.key}`;
	return (
		<li
			aria-labelledby={headingId}
			className="flex flex-col gap-stack rounded-md border border-border p-4"
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex min-w-0 flex-col gap-1">
					<h3
						id={headingId}
						className="wrap-break-word font-medium text-body-md"
					>
						{name}
					</h3>
					<span className="text-label-caps text-muted-foreground">
						{document.required
							? t("admin.drivers.detail.required")
							: t("admin.drivers.detail.optional")}
					</span>
				</div>
				<StatusBadge kind="document" status={entry.status} />
			</div>
			<div className="grid grid-cols-1 gap-stack @md/formSection:grid-cols-2">
				<DriverFact
					label={t("admin.drivers.detail.submittedAt")}
					value={displayTime(document.submittedAt)}
				/>
				<DriverFact
					label={t("admin.drivers.detail.reviewedAt")}
					value={displayTime(document.reviewedAt)}
				/>
			</div>
			<DriverDocumentContent content={entry.content} documentName={name} />
			{document.status === "REJECTED" &&
			document.rejectionReason !== null &&
			document.rejectionReason.trim().length > 0 ? (
				<div className="flex flex-col gap-1 rounded-md bg-destructive-soft p-3 text-destructive-soft-foreground">
					<span className="text-body-md font-medium">
						{t("admin.drivers.detail.rejectionReason")}
					</span>
					<p className="wrap-break-word whitespace-pre-wrap text-body-md">
						{document.rejectionReason}
					</p>
				</div>
			) : null}
			{entry.canReview ? (
				<DocumentReviewButtons
					documentKey={document.key}
					headingId={headingId}
					review={review}
					isOtherDecisionPending={isOtherDecisionPending}
				/>
			) : null}
		</li>
	);
}

/** Approve sends at once; reject opens the reason dialog. One decision at a time. */
function DocumentReviewButtons({
	documentKey,
	headingId,
	review,
	isOtherDecisionPending,
}: {
	readonly documentKey: string;
	readonly headingId: string;
	readonly review: DocumentReview;
	readonly isOtherDecisionPending: boolean;
}) {
	const { t } = useTranslation();
	const isBusy = review.pending !== null || isOtherDecisionPending;
	const isSending = (decision: DocumentDecision): boolean =>
		review.pending?.documentKey === documentKey &&
		review.pending.decision === decision;
	return (
		<div className="flex flex-wrap gap-2">
			<Button
				type="button"
				variant="secondary"
				disabled={isBusy}
				aria-describedby={headingId}
				onClick={() => {
					review.approve(documentKey);
				}}
			>
				<CheckIcon aria-hidden="true" />
				{isSending("approve")
					? t("admin.drivers.detail.acting")
					: t("admin.drivers.detail.approveDocument")}
			</Button>
			<Button
				type="button"
				variant="outline"
				disabled={isBusy}
				aria-describedby={headingId}
				onClick={() => {
					review.startReject(documentKey);
				}}
			>
				<XIcon aria-hidden="true" />
				{isSending("reject")
					? t("admin.drivers.detail.acting")
					: t("admin.drivers.detail.rejectDocument")}
			</Button>
		</div>
	);
}
