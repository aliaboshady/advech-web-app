import { CheckCircle2Icon, MinusCircleIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import NoDataFound from "@/components/NoDataFound";
import DataTable, { Column } from "@/components/Table/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { rejectionReasonLabel } from "../../drivers/rejection-reason-label";
import { documentTypeLabel } from "../document-type-label";
import { CatalogRejectionReason } from "../types";

type RejectionReasonTableProps = {
	readonly reasons: readonly CatalogRejectionReason[];
	readonly isLoading: boolean;
	readonly isUpdating: boolean;
	/** The reason whose retire/restore is sending. */
	readonly changingKey?: string | null;
	/** The reason whose retire/restore last went through. */
	readonly changedKey?: string | null;
	/** The first action, offered when the catalog has no reasons. */
	readonly emptyAction: React.ReactNode;
	readonly onEdit: (reason: CatalogRejectionReason) => void;
	readonly onSetActive: (
		reason: CatalogRejectionReason,
		active: boolean,
	) => void;
};

/** Active or Retired, always with a label and icon so colour is never the only cue. */
function CatalogStatusBadge({ active }: { readonly active: boolean }) {
	const { t } = useTranslation();
	if (active) {
		return (
			<Badge variant="success">
				<CheckCircle2Icon aria-hidden="true" />
				{t("admin.rejectionReasons.active")}
			</Badge>
		);
	}
	return (
		<Badge variant="outline" className="text-muted-foreground">
			<MinusCircleIcon aria-hidden="true" />
			{t("admin.rejectionReasons.retired")}
		</Badge>
	);
}

function DocumentTypesCell({
	documentTypeKeys,
}: {
	readonly documentTypeKeys: readonly string[];
}) {
	const { t } = useTranslation();
	if (documentTypeKeys.length === 0) {
		return t("admin.rejectionReasons.allDocumentTypes");
	}
	return (
		<ul className="flex max-w-xs flex-wrap gap-1">
			{documentTypeKeys.map((key) => (
				<li key={key}>
					<Badge variant="outline">{documentTypeLabel(key, t)}</Badge>
				</li>
			))}
		</ul>
	);
}

/** Every Rejection reason. Retired reasons are muted and carry a Retired badge. */
export function RejectionReasonTable({
	reasons,
	isLoading,
	isUpdating,
	changingKey = null,
	changedKey = null,
	emptyAction,
	onEdit,
	onSetActive,
}: RejectionReasonTableProps) {
	const { t, i18n } = useTranslation();
	if (!isLoading && reasons.length === 0) {
		return (
			<NoDataFound
				title={t("admin.rejectionReasons.empty")}
				description={t("admin.rejectionReasons.emptyDescription")}
				action={emptyAction}
			/>
		);
	}
	const columns: Column[] = [
		{
			header: () => t("admin.rejectionReasons.columns.key"),
			value: (reason: CatalogRejectionReason) => (
				<span dir="ltr">{reason.key}</span>
			),
			cellClassName: "font-normal",
		},
		{
			header: () => t("admin.rejectionReasons.columns.label"),
			value: (reason: CatalogRejectionReason) =>
				rejectionReasonLabel(reason, i18n.language),
		},
		{
			header: () => t("admin.rejectionReasons.columns.documentTypes"),
			value: (reason: CatalogRejectionReason) => (
				<DocumentTypesCell documentTypeKeys={reason.documentTypeKeys} />
			),
			cellClassName: "font-normal",
		},
		{
			header: () => t("admin.rejectionReasons.columns.status"),
			value: (reason: CatalogRejectionReason) => (
				<CatalogStatusBadge active={reason.active} />
			),
		},
		{
			header: () => t("admin.rejectionReasons.columns.actions"),
			value: (reason: CatalogRejectionReason) => (
				<div className="flex gap-2">
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={() => onEdit(reason)}
					>
						{t("common.edit")}
					</Button>
					<Button
						type="button"
						variant="outline"
						size="sm"
						loading={changingKey === reason.key}
						success={changedKey === reason.key}
						disabled={isUpdating}
						onClick={() => onSetActive(reason, !reason.active)}
					>
						{reason.active
							? t("admin.rejectionReasons.retire")
							: t("admin.rejectionReasons.restore")}
					</Button>
				</div>
			),
		},
	];
	return (
		<DataTable
			className="rounded-none border-0"
			rowClassName={(reason: CatalogRejectionReason) =>
				reason.active
					? undefined
					: "bg-muted/40 [&>td:not(:last-child)]:text-muted-foreground"
			}
			items={[...reasons]}
			columns={columns}
			loading={isLoading}
		/>
	);
}
