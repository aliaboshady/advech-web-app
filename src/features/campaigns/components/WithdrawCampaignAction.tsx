import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import { Button } from "@/components/ui/button";
import useRequest from "@/hooks/useRequest";
import { withdrawCampaign } from "../api/withdraw-campaign";
import { CONFIRMED_MOVE_COPY } from "../lifecycle-copy";
import { showLifecycleRefusal } from "../show-lifecycle-refusal";
import type { Campaign } from "../types";
import { useRecoverFromCampaignRefusal } from "../use-recover-from-campaign-refusal";

const copy = CONFIRMED_MOVE_COPY.withdraw;

type Props = { campaign: Campaign };

/**
 * The Review step's Withdraw button and its confirmation. On success the
 * route reloads, so the Campaign shows as an editable draft again.
 */
export function WithdrawCampaignAction({ campaign }: Props) {
	const { t, i18n } = useTranslation();
	const router = useRouter();
	const { request } = useRequest(withdrawCampaign, { showErrorToast: false });
	const recover = useRecoverFromCampaignRefusal();
	const [isConfirming, setIsConfirming] = useState(false);
	const confirmation = copy.confirmation(t, campaign);

	// Resolves to false on failure, so the confirm button shows no ✓.
	const withdraw = async (): Promise<boolean> => {
		try {
			await request(campaign.id);
			toast.success(copy.success(t));
			await router.invalidate();
			return true;
		} catch (error) {
			showLifecycleRefusal(error, i18n.language);
			await recover(error);
			return false;
		}
	};

	return (
		<div className="w-full sm:ms-auto sm:w-auto">
			<Button
				type="button"
				variant="secondary"
				className="w-full sm:w-fit"
				onClick={() => setIsConfirming(true)}
			>
				{t("campaigns.review.withdraw")}
			</Button>
			<ConfirmationDialog
				open={isConfirming}
				setOpen={setIsConfirming}
				item={campaign}
				onAction={withdraw}
				title={confirmation.title}
				description={confirmation.description}
				confirmLabel={confirmation.confirm}
			/>
		</div>
	);
}
