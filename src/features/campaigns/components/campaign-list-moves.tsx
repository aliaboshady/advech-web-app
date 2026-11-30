import { TFunction } from "i18next";
import { ArchiveIcon, TrashIcon, Undo2Icon } from "lucide-react";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import {
	DropdownAction,
	DropdownActionDialogProps,
} from "@/components/Table/DropdownActions";
import useRequest from "@/hooks/useRequest";
import { BackendResponse } from "@/types";
import { archiveCampaign } from "../api/archive-campaign";
import { deleteCampaign } from "../api/delete-campaign";
import { withdrawCampaign } from "../api/withdraw-campaign";
import {
	CampaignLifecycleMove,
	MovePrompt,
	offeredLifecycleMoves,
} from "../lifecycle-moves";
import { isStaleCampaignRefusal } from "../lifecycle-refusal";
import { Campaign } from "../types";

type Confirmation = { title: string; description: string; confirm: string };

type ListMove = {
	move: CampaignLifecycleMove;
	icon: ReactNode;
	send: (campaignId: string) => Promise<BackendResponse<unknown>>;
	menuLabel: (t: TFunction) => string;
	confirmation: (t: TFunction, campaign: Campaign) => Confirmation;
	success: (t: TFunction) => string;
};

/**
 * Lifecycle moves offered from a campaigns list row, in menu order.
 * Submit is left out on purpose: it lives on the Review step only.
 * Each row shows only the moves `offeredLifecycleMoves` allows for its status.
 */
const LIST_MOVES: readonly ListMove[] = [
	{
		move: "withdraw",
		icon: <Undo2Icon />,
		send: withdrawCampaign,
		menuLabel: (t) => t("campaigns.lifecycle.withdraw.menuLabel"),
		confirmation: (t, campaign) => ({
			title: t("campaigns.lifecycle.withdraw.title"),
			description: t("campaigns.lifecycle.withdraw.description", {
				name: campaign.name,
			}),
			confirm: t("campaigns.lifecycle.withdraw.confirm"),
		}),
		success: (t) => t("campaigns.lifecycle.withdraw.success"),
	},
	{
		move: "archive",
		icon: <ArchiveIcon />,
		send: archiveCampaign,
		menuLabel: (t) => t("campaigns.lifecycle.archive.menuLabel"),
		confirmation: (t, campaign) => ({
			title: t("campaigns.lifecycle.archive.title"),
			description: t("campaigns.lifecycle.archive.description", {
				name: campaign.name,
			}),
			confirm: t("campaigns.lifecycle.archive.confirm"),
		}),
		success: (t) => t("campaigns.lifecycle.archive.success"),
	},
	{
		move: "delete",
		icon: <TrashIcon className="text-destructive" />,
		send: deleteCampaign,
		menuLabel: (t) => t("campaigns.lifecycle.delete.menuLabel"),
		confirmation: (t, campaign) => ({
			title: t("campaigns.lifecycle.delete.title"),
			description: t("campaigns.lifecycle.delete.description", {
				name: campaign.name,
			}),
			confirm: t("campaigns.lifecycle.delete.confirm"),
		}),
		success: (t) => t("campaigns.lifecycle.delete.success"),
	},
];

const promptFor = (
	campaign: Campaign,
	move: CampaignLifecycleMove,
): MovePrompt | undefined =>
	offeredLifecycleMoves(campaign.status).find(
		(offered) => offered.move === move,
	)?.prompt;

type MoveDialogProps = DropdownActionDialogProps<
	Campaign,
	{ listMove: ListMove }
>;

function CampaignMoveDialog({ listMove, item, ...dialog }: MoveDialogProps) {
	const { t } = useTranslation();
	if (!item) {
		return null;
	}
	const copy = listMove.confirmation(t, item);
	return (
		<ConfirmationDialog
			{...dialog}
			item={item}
			title={copy.title}
			description={copy.description}
			confirmLabel={copy.confirm}
			destructive={promptFor(item, listMove.move) === "destructiveConfirm"}
		/>
	);
}

type SendMovePayload = { listMove: ListMove; campaignId: string };

const sendMove = ({ listMove, campaignId }: SendMovePayload) =>
	listMove.send(campaignId);

/**
 * Row-menu items for the lifecycle moves, wired to confirm, send, toast and
 * reload the list. `reload` runs after a success, and after a refusal that
 * means the row's status is out of date.
 */
export function useCampaignListMoves(
	reload: () => void,
): DropdownAction<Campaign>[] {
	const { t } = useTranslation();
	const { request } = useRequest(sendMove);

	// ConfirmationDialog awaits this and must never see it reject.
	const run = async (listMove: ListMove, campaign: Campaign) => {
		try {
			await request({ listMove, campaignId: campaign.id });
			toast.success(listMove.success(t));
			reload();
		} catch (error) {
			// useRequest has already shown the message.
			if (isStaleCampaignRefusal(error)) {
				reload();
			}
		}
	};

	return LIST_MOVES.map((listMove) => ({
		label: listMove.menuLabel(t),
		icon: listMove.icon,
		isHidden: (campaign: Campaign) =>
			promptFor(campaign, listMove.move) === undefined,
		dialog: CampaignMoveDialog,
		props: {
			listMove,
			onAction: (campaign: Campaign) => run(listMove, campaign),
		},
	}));
}
