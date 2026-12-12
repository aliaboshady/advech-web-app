import { CheckIcon, XIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { Button } from "@/components/ui/button";
import { FormPanel } from "@/features/campaigns/components/Forms/FormPanel";
import { ActionError } from "../../components/ActionError";
import { Fact, FactGrid } from "../../components/Fact";
import { DocumentDecision } from "../api/review-driver-document";
import { documentName } from "../document-name";
import { DocumentRejection } from "../driver-detail";
import { displayTime } from "../driver-display";
import { OfferedDocument } from "../driver-review-rules";
import { DocumentReview } from "../use-document-review";
import { DriverDocumentContent } from "./DriverDocumentContent";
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
		<FormPanel
			title={t("admin.drivers.detail.documents")}
			description={t("admin.drivers.detail.documentsDescription")}
		>
			{changesRequested ? (
				<DriverWarning>
					{t("admin.drivers.detail.changesRequested")}
				</DriverWarning>
			) : null}
			{review.error ? <ActionError message={review.error} /> : null}
			{documents.length === 0 ? (
				<p className="text-body-md text-muted-foreground">
					{t("admin.drivers.detail.noDocuments")}
				</p>
			) : (
				<ul className="flex flex-col gap-stack">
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
		</FormPanel>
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
			className="flex flex-col gap-stack rounded-lg border border-border p-4"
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
			<FactGrid>
				<Fact
					label={t("admin.drivers.detail.submittedAt")}
					value={displayTime(document.submittedAt)}
				/>
				<Fact
					label={t("admin.drivers.detail.reviewedAt")}
					value={displayTime(document.reviewedAt)}
				/>
			</FactGrid>
			<DriverDocumentContent content={entry.content} documentName={name} />
			{document.status === "REJECTED" && document.rejection ? (
				<RejectionNotice rejection={document.rejection} />
			) : null}
			{entry.canReview ? (
				<DocumentReviewButtons
					documentKey={document.key}
					documentName={name}
					headingId={headingId}
					review={review}
					isOtherDecisionPending={isOtherDecisionPending}
				/>
			) : null}
		</li>
	);
}

/** What the Driver was told: each reason in the Admin's language, then the note. */
function RejectionNotice({
	rejection,
}: {
	readonly rejection: DocumentRejection;
}) {
	const { t, i18n } = useTranslation();
	const note = rejection.note?.trim();
	if (rejection.reasons.length === 0 && !note) {
		return null;
	}
	return (
		<div className="flex flex-col gap-1 rounded-md bg-destructive-soft p-3 text-destructive-soft-foreground">
			<span className="text-body-md font-medium">
				{t("admin.drivers.detail.rejectionReasons")}
			</span>
			{rejection.reasons.length > 0 ? (
				<ul className="list-disc ps-5 text-body-md">
					{rejection.reasons.map((reason) => (
						<li key={reason.key} className="wrap-break-word">
							{i18n.language === "ar" ? reason.labelAr : reason.labelEn}
						</li>
					))}
				</ul>
			) : null}
			{note ? (
				<p className="wrap-break-word whitespace-pre-wrap text-body-md">
					{note}
				</p>
			) : null}
		</div>
	);
}

/** Approve sends at once; reject opens the reason dialog. One decision at a time. */
function DocumentReviewButtons({
	documentKey,
	documentName: name,
	headingId,
	review,
	isOtherDecisionPending,
}: {
	readonly documentKey: string;
	readonly documentName: string;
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
		<div
			role="group"
			aria-label={t("admin.drivers.detail.documentActions", { name })}
			className="flex flex-wrap gap-2 border-t border-border pt-stack"
		>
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
