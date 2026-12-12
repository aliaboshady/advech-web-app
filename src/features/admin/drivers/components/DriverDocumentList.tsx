import { PencilIcon, Undo2Icon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToggleChip } from "@/components/inputs/ToggleChip";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { Button } from "@/components/ui/button";
import { FormPanel } from "@/features/campaigns/components/Forms/FormPanel";
import { Fact, FactGrid } from "../../components/Fact";
import { documentName } from "../document-name";
import { DocumentRejection, DriverDetail } from "../driver-detail";
import { displayTime } from "../driver-display";
import { OfferedDocument, OfferedReview } from "../driver-review-rules";
import { rejectionReasonLabel } from "../rejection-reason-label";
import { ReviewDrafting } from "../use-review-draft";
import { DriverDocumentContent } from "./DriverDocumentContent";
import { DriverReviewSubmit } from "./DriverReviewSubmit";
import { DriverWarning } from "./DriverWarning";
import { RejectionDialog } from "./RejectionDialog";

type DriverDocumentListProps = {
	readonly driver: DriverDetail;
	readonly documents: readonly OfferedDocument[];
	readonly offeredReview: OfferedReview;
	readonly changesRequested: boolean;
	readonly review: ReviewDrafting;
	/** A Driver action is sending, so the Review waits. */
	readonly isOtherDecisionPending: boolean;
	readonly isApproveAvailable: boolean;
};

/** Every Document on the checklist, submitted or not, and the Review being drafted. */
export function DriverDocumentList({
	driver,
	documents,
	offeredReview,
	changesRequested,
	review,
	isOtherDecisionPending,
	isApproveAvailable,
}: DriverDocumentListProps) {
	const { t } = useTranslation();
	const documentBeingRejected = documents.find(
		(entry) => entry.document.key === review.rejectingKey && entry.canReview,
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
						/>
					))}
				</ul>
			)}
			<DriverReviewSubmit
				driver={driver}
				offered={offeredReview}
				review={review}
				isOtherDecisionPending={isOtherDecisionPending}
				isSecondary={isApproveAvailable}
			/>
			{documentBeingRejected ? (
				<RejectionDialog
					key={documentBeingRejected.document.key}
					documentKey={documentBeingRejected.document.key}
					documentName={documentName(documentBeingRejected.displayName, t)}
					initial={rejectionToEdit(documentBeingRejected)}
					onClose={review.cancelReject}
					onSave={(rejection) => {
						review.reject(documentBeingRejected.document, rejection);
					}}
				/>
			) : null}
		</FormPanel>
	);
}

/** The drafted rejection, else the one a revision would reword. */
function rejectionToEdit({ drafted, document, isRevision }: OfferedDocument) {
	if (drafted?.decision === "REJECTED") {
		return drafted;
	}
	if (!isRevision || !document.rejection) {
		return null;
	}
	const { reasons, note } = document.rejection;
	return { reasons, note: note ?? "" };
}

function DriverDocumentItem({
	entry,
	review,
}: {
	readonly entry: OfferedDocument;
	readonly review: ReviewDrafting;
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
				<DocumentChoices
					entry={entry}
					documentName={name}
					headingId={headingId}
					review={review}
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
	const { t } = useTranslation();
	if (rejection.reasons.length === 0 && !rejection.note?.trim()) {
		return null;
	}
	return (
		<div className="flex flex-col gap-1 rounded-md bg-destructive-soft p-3 text-destructive-soft-foreground">
			<span className="text-body-md font-medium">
				{t("admin.drivers.detail.rejectionReasons")}
			</span>
			<ReasonsAndNote rejection={rejection} />
		</div>
	);
}

function ReasonsAndNote({
	rejection,
}: {
	readonly rejection: DocumentRejection;
}) {
	const { i18n } = useTranslation();
	const note = rejection.note?.trim();
	return (
		<>
			{rejection.reasons.length > 0 ? (
				<ul className="list-disc ps-5 text-body-md">
					{rejection.reasons.map((reason) => (
						<li key={reason.key} className="wrap-break-word">
							{rejectionReasonLabel(reason, i18n.language)}
						</li>
					))}
				</ul>
			) : null}
			{note ? (
				<p className="wrap-break-word whitespace-pre-wrap text-body-md">
					{note}
				</p>
			) : null}
		</>
	);
}

/**
 * Approve or Reject, changeable until the Review is submitted.
 * On a decided Document the current decision starts out picked.
 */
function DocumentChoices({
	entry,
	documentName: name,
	headingId,
	review,
}: {
	readonly entry: OfferedDocument;
	readonly documentName: string;
	readonly headingId: string;
	readonly review: ReviewDrafting;
}) {
	const { t } = useTranslation();
	const { document, drafted } = entry;
	const isLocked = review.isSubmitting || review.isStale;
	return (
		<div
			role="group"
			aria-label={t("admin.drivers.detail.documentActions", { name })}
			className="flex flex-col gap-2 border-t border-border pt-stack"
		>
			<div className="flex flex-wrap gap-2">
				<ToggleChip
					className="rounded-md"
					selected={entry.selected === "APPROVED"}
					disabled={isLocked}
					aria-describedby={headingId}
					onClick={() => {
						review.approve(document);
					}}
				>
					{t("admin.drivers.detail.approveDocument")}
				</ToggleChip>
				<ToggleChip
					className="rounded-md"
					selected={entry.selected === "REJECTED"}
					disabled={isLocked}
					aria-describedby={headingId}
					onClick={() => {
						review.startReject(document.key);
					}}
				>
					{t("admin.drivers.detail.rejectDocument")}
				</ToggleChip>
			</div>
			{drafted?.decision === "APPROVED" ? (
				<p className="text-body-md text-muted-foreground">
					{t("admin.drivers.detail.draftedApproval")}
				</p>
			) : null}
			{drafted?.decision === "REJECTED" ? (
				<div className="flex flex-col gap-1 rounded-md bg-muted p-3">
					<span className="text-body-md font-medium">
						{t("admin.drivers.detail.draftedRejection")}
					</span>
					<ReasonsAndNote rejection={drafted} />
				</div>
			) : null}
			<div className="flex flex-wrap gap-2 empty:hidden">
				{entry.selected === "REJECTED" ? (
					<Button
						type="button"
						variant="ghost"
						disabled={isLocked}
						aria-describedby={headingId}
						onClick={() => {
							review.startReject(document.key);
						}}
					>
						<PencilIcon aria-hidden="true" />
						{t("admin.drivers.detail.editRejection")}
					</Button>
				) : null}
				{entry.isRevision && drafted ? (
					<Button
						type="button"
						variant="ghost"
						disabled={isLocked}
						aria-describedby={headingId}
						onClick={() => {
							review.discard(document.key);
						}}
					>
						<Undo2Icon aria-hidden="true" className="rtl:-scale-x-100" />
						{t("admin.drivers.detail.undoChange")}
					</Button>
				) : null}
			</div>
		</div>
	);
}
