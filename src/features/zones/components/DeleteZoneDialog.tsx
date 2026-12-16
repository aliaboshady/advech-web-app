import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import { DropdownActionDialogProps } from "@/components/Table/DropdownActions";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { getCampaign } from "@/features/campaigns/api/get-campaign";
import { isNotApproved } from "@/features/onboarding/onboarding-errors";
import useRequest from "@/hooks/useRequest";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { deleteZone } from "../api/delete-zone";
import { ZoneRef } from "../types";
import {
	BlockingCampaign,
	resolveBlockingCampaigns,
	zoneInUseCampaignIds,
} from "../zone-delete";
import { ZoneInUseNotice } from "./ZoneInUseNotice";

export type DeleteZoneDialogProps = DropdownActionDialogProps<
	ZoneRef,
	{
		/** Runs once the Zone is deleted, to drop it from the screen. */
		onDeleted: (zone: ZoneRef) => void;
		/** Runs when the Zone was already gone, so the screen can reload. */
		onNotFound?: (zone: ZoneRef) => void;
		/** The Campaign open on this screen, if any; see `ZoneInUseNotice`. */
		currentCampaignId?: string;
	}
>;

/**
 * Deletes a Zone after a destructive confirmation. When a Campaign still
 * targets it, the dialog switches to name those Campaigns instead.
 */
export function DeleteZoneDialog({
	open,
	setOpen,
	item: zone,
	onDeleted,
	onNotFound,
	currentCampaignId,
}: DeleteZoneDialogProps) {
	const { t, i18n } = useTranslation();
	const [blocking, setBlocking] = useState<BlockingCampaign[] | null>(null);
	const [deleting, setDeleting] = useState(false);
	const { request } = useRequest(deleteZone, { showErrorToast: false });

	if (!zone) {
		return null;
	}

	const handleOpenChange = (value: boolean) => {
		// Escape or a click outside must not drop the answer to a delete in flight.
		if (!value && deleting) {
			return;
		}
		setOpen(value);
		if (!value) {
			setBlocking(null);
		}
	};

	// Resolves to false on failure, so the confirm button shows no ✓.
	const confirm = async (): Promise<boolean> => {
		setDeleting(true);
		try {
			await request(zone.id);
			toast.success(t("zones.delete.success", { name: zone.name }));
			onDeleted(zone);
			setOpen(false);
			return true;
		} catch (error) {
			const campaignIds = zoneInUseCampaignIds(error);
			if (campaignIds.length > 0) {
				setBlocking(await resolveBlockingCampaigns(campaignIds, getCampaign));
				return false;
			}
			showRefusal(error, i18n.language);
			if (isErrorResponse(error) && error.code === "ZONE_NOT_FOUND") {
				onNotFound?.(zone);
			}
			setOpen(false);
			return false;
		} finally {
			setDeleting(false);
		}
	};

	if (blocking) {
		return (
			<Dialog open={open} onOpenChange={handleOpenChange}>
				{/* The notice below describes the dialog; it holds a list, so it can't sit in DialogDescription's <p>. */}
				<DialogContent aria-describedby={undefined}>
					<DialogHeader>
						<DialogTitle>
							{t("zones.delete.inUse.title", { name: zone.name })}
						</DialogTitle>
					</DialogHeader>
					<ZoneInUseNotice
						campaigns={blocking}
						currentCampaignId={currentCampaignId}
					/>
					<DialogFooter>
						<DialogClose asChild>
							<Button variant="secondary">{t("common.close")}</Button>
						</DialogClose>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		);
	}

	return (
		<ConfirmationDialog
			open={open}
			setOpen={handleOpenChange}
			item={zone}
			onAction={confirm}
			closeOnAction={false}
			title={t("zones.delete.title", { name: zone.name })}
			description={t("zones.delete.description")}
			confirmLabel={t("zones.delete.confirm")}
			destructive
		/>
	);
}

function showRefusal(error: unknown, language: string): void {
	if (error instanceof Error) {
		toast.error(error.message);
		return;
	}
	// useRequest already sends a not-approved Advertiser to the right screen.
	if (isErrorResponse(error) && !isNotApproved(error)) {
		toast.error(resolveErrorMessage(error, language));
	}
}
