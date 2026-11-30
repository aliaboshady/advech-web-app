import { BanIcon, CheckIcon, LucideIcon, PlayIcon, XIcon } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import { Button } from "@/components/ui/button";
import { reviewActionVariant } from "@/features/admin/advertisers/review-action-style";
import { documentName } from "../document-name";
import {
	ConsentNotice,
	DriverAction,
	OfferedDriverAction,
} from "../driver-review-rules";
import { ConfirmedDriverAction, DriverActions } from "../use-driver-actions";
import { DriverWarning } from "./DriverWarning";

const actionLabelKeys = {
	approve: "admin.drivers.detail.approve",
	reject: "admin.drivers.detail.reject",
	suspend: "admin.drivers.detail.suspend",
	unsuspend: "admin.drivers.detail.unsuspend",
} as const;

const actionIcons: Record<DriverAction, LucideIcon> = {
	approve: CheckIcon,
	reject: XIcon,
	suspend: BanIcon,
	unsuspend: PlayIcon,
};

const confirmKeys = {
	reject: {
		title: "admin.drivers.detail.rejectTitle",
		description: "admin.drivers.detail.rejectConfirm",
	},
	suspend: {
		title: "admin.drivers.detail.suspendTitle",
		description: "admin.drivers.detail.suspendConfirm",
	},
} as const satisfies Record<
	ConfirmedDriverAction,
	{ title: string; description: string }
>;

type DriverActionButtonsProps = {
	readonly offers: readonly OfferedDriverAction[];
	readonly optionalDocumentPending: boolean;
	/** Repeated beside Approve so the Admin sees it before approving. Never disables approve. */
	readonly consentNotice: ConsentNotice;
	readonly actions: DriverActions;
	/** Another decision on this page is sending. */
	readonly isOtherDecisionPending: boolean;
};

/**
 * The Driver actions the rules offer. Approve and unsuspend send at once;
 * reject and suspend confirm first. Approve stays disabled while Documents block it.
 */
export function DriverActionButtons({
	offers,
	optionalDocumentPending,
	consentNotice,
	actions,
	isOtherDecisionPending,
}: DriverActionButtonsProps) {
	const { t } = useTranslation();
	const blockersId = useId();
	const isBusy = actions.pending !== null || isOtherDecisionPending;
	const approve = offers.find((offer) => offer.action === "approve");
	const blockers = approve?.blockedBy ?? [];
	if (offers.length === 0) {
		return actions.error === null ? null : (
			<ActionError message={actions.error} />
		);
	}
	return (
		<div className="flex flex-col gap-stack @md/formSection:col-span-2">
			<div className="flex flex-col gap-1">
				<h3 className="font-medium text-body-md">
					{t("admin.drivers.detail.actions")}
				</h3>
				<p className="text-body-md text-muted-foreground">
					{t("admin.drivers.detail.actionsDescription")}
				</p>
			</div>
			{actions.error ? <ActionError message={actions.error} /> : null}
			{approve && consentNotice !== null ? (
				<DriverWarning>
					{t(`admin.drivers.detail.${consentNotice}`)}
				</DriverWarning>
			) : null}
			{optionalDocumentPending ? (
				<DriverWarning>
					{t("admin.drivers.detail.optionalDocumentPending")}
				</DriverWarning>
			) : null}
			{blockers.length > 0 ? (
				<div
					id={blockersId}
					className="flex flex-col gap-1 rounded-md bg-muted p-3 text-body-md"
				>
					<p>{t("admin.drivers.detail.approveBlocked")}</p>
					<ul className="list-inside list-disc">
						{blockers.map((entry) => (
							<li key={entry.document.key} className="wrap-break-word">
								{documentName(entry.displayName, t)}
							</li>
						))}
					</ul>
				</div>
			) : null}
			<div className="flex flex-wrap gap-2">
				{offers.map((offer) => {
					const Icon = actionIcons[offer.action];
					const isBlocked = offer.blockedBy.length > 0;
					return (
						<Button
							key={offer.action}
							type="button"
							variant={reviewActionVariant(offer.action)}
							disabled={isBusy || isBlocked}
							aria-describedby={isBlocked ? blockersId : undefined}
							onClick={() => {
								actions.start(offer);
							}}
						>
							<Icon aria-hidden="true" />
							{actions.pending === offer.action
								? t("admin.drivers.detail.acting")
								: t(actionLabelKeys[offer.action])}
						</Button>
					);
				})}
			</div>
			{actions.confirming ? (
				<ConfirmationDialog
					open
					setOpen={(isOpen: boolean) => {
						if (!isOpen && actions.pending === null) {
							actions.cancelConfirm();
						}
					}}
					title={t(confirmKeys[actions.confirming].title)}
					description={t(confirmKeys[actions.confirming].description)}
					confirmLabel={
						actions.pending !== null
							? t("admin.drivers.detail.acting")
							: t(actionLabelKeys[actions.confirming])
					}
					destructive
					closeOnAction={false}
					onAction={actions.confirm}
				/>
			) : null}
		</div>
	);
}

function ActionError({ message }: { readonly message: string }) {
	return (
		<p
			role="alert"
			className="rounded-md bg-destructive-soft p-3 text-body-md text-destructive-soft-foreground @md/formSection:col-span-2"
		>
			{message}
		</p>
	);
}
