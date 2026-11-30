import { useTranslation } from "react-i18next";
import { FormSectionCard } from "@/components/FormSectionCard";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { DocumentDisplayName, OfferedDocument } from "../driver-review-rules";
import { DriverDocumentContent } from "./DriverDocumentContent";
import { DriverFact, displayTime } from "./DriverFact";

type DriverDocumentListProps = {
	readonly documents: readonly OfferedDocument[];
};

/** Every Document on the checklist, submitted or not. */
export function DriverDocumentList({ documents }: DriverDocumentListProps) {
	const { t } = useTranslation();
	return (
		<FormSectionCard
			title={t("admin.drivers.detail.documents")}
			description={t("admin.drivers.detail.documentsDescription")}
		>
			{documents.length === 0 ? (
				<p className="text-body-md text-muted-foreground @md/formSection:col-span-2">
					{t("admin.drivers.detail.noDocuments")}
				</p>
			) : (
				<ul className="flex flex-col gap-stack @md/formSection:col-span-2">
					{documents.map((entry) => (
						<DriverDocumentItem key={entry.document.key} entry={entry} />
					))}
				</ul>
			)}
		</FormSectionCard>
	);
}

function useDocumentName(displayName: DocumentDisplayName): string {
	const { t } = useTranslation();
	return "nameKey" in displayName ? t(displayName.nameKey) : displayName.name;
}

function DriverDocumentItem({ entry }: { readonly entry: OfferedDocument }) {
	const { t } = useTranslation();
	const { document } = entry;
	const name = useDocumentName(entry.displayName);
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
		</li>
	);
}
