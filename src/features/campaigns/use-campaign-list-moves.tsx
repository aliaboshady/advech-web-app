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
import { archiveCampaign } from "./api/archive-campaign";
import { deleteCampaign } from "./api/delete-campaign";
import { withdrawCampaign } from "./api/withdraw-campaign";
import { CONFIRMED_MOVE_COPY, ConfirmedMoveCopy } from "./lifecycle-copy";
import {
	CampaignLifecycleMove,
	offersMove,
	promptFor,
} from "./lifecycle-moves";
import { isStaleCampaignRefusal } from "./lifecycle-refusal";
import { showLifecycleRefusal } from "./show-lifecycle-refusal";
import { Campaign } from "./types";

type ListMove = ConfirmedMoveCopy & {
	move: CampaignLifecycleMove;
	icon: ReactNode;
	call: (campaignId: string) => Promise<BackendResponse<unknown>>;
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
		call: withdrawCampaign,
		...CONFIRMED_MOVE_COPY.withdraw,
	},
	{
		move: "archive",
		icon: <ArchiveIcon />,
		call: archiveCampaign,
		...CONFIRMED_MOVE_COPY.archive,
	},
	{
		move: "delete",
		icon: <TrashIcon className="text-destructive" />,
		call: deleteCampaign,
		...CONFIRMED_MOVE_COPY.delete,
	},
];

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
			destructive={
				promptFor(item.status, listMove.move) === "destructiveConfirm"
			}
		/>
	);
}

type RequestMovePayload = { listMove: ListMove; campaignId: string };

const requestMove = ({ listMove, campaignId }: RequestMovePayload) =>
	listMove.call(campaignId);

/**
 * Row-menu items for the lifecycle moves, wired to confirm, request, toast and
 * reload the list. `reload` runs after a success, and after a refusal that
 * means the row's status is out of date.
 */
export function useCampaignListMoves(
	reload: () => void,
): DropdownAction<Campaign>[] {
	const { t, i18n } = useTranslation();
	const { request } = useRequest(requestMove, { showErrorToast: false });

	// Resolves to false on failure, so the confirm button shows no ✓.
	const run = async (
		listMove: ListMove,
		campaign: Campaign,
	): Promise<boolean> => {
		try {
			await request({ listMove, campaignId: campaign.id });
			toast.success(listMove.success(t));
			reload();
			return true;
		} catch (error) {
			showLifecycleRefusal(error, i18n.language);
			if (isStaleCampaignRefusal(error)) {
				reload();
			}
			return false;
		}
	};

	return LIST_MOVES.map((listMove) => ({
		label: listMove.menuLabel(t),
		icon: listMove.icon,
		isHidden: (campaign: Campaign) =>
			!offersMove(campaign.status, listMove.move),
		dialog: CampaignMoveDialog,
		props: {
			listMove,
			onAction: (campaign: Campaign) => run(listMove, campaign),
		},
	}));
}
