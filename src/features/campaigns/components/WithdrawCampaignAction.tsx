import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import { Button } from "@/components/ui/button";
import useRequest from "@/hooks/useRequest";
import { withdrawCampaign } from "../api/withdraw-campaign";
import type { Campaign } from "../types";
import { useRecoverFromCampaignRefusal } from "./use-recover-from-campaign-refusal";

type Props = { campaign: Campaign };

/**
 * The Review step's Withdraw button and its confirmation. On success the
 * route reloads, so the Campaign shows as an editable draft again.
 */
export function WithdrawCampaignAction({ campaign }: Props) {
	const { t } = useTranslation();
	const router = useRouter();
	const { request } = useRequest(withdrawCampaign);
	const recover = useRecoverFromCampaignRefusal();
	const [isConfirming, setIsConfirming] = useState(false);

	// ConfirmationDialog awaits this and must never see it reject.
	const withdraw = async () => {
		try {
			await request(campaign.id);
			toast.success(t("campaigns.lifecycle.withdraw.success"));
			await router.invalidate();
		} catch (error) {
			// useRequest has already shown the message.
			await recover(error);
		}
	};

	return (
		<>
			<Button
				type="button"
				variant="secondary"
				onClick={() => setIsConfirming(true)}
			>
				{t("campaigns.review.withdraw")}
			</Button>
			<ConfirmationDialog
				open={isConfirming}
				setOpen={setIsConfirming}
				item={campaign}
				onAction={withdraw}
				title={t("campaigns.lifecycle.withdraw.title")}
				description={t("campaigns.lifecycle.withdraw.description", {
					name: campaign.name,
				})}
				confirmLabel={t("campaigns.lifecycle.withdraw.confirm")}
			/>
		</>
	);
}
