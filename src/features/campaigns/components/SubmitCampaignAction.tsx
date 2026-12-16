import { useRouter } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import useRequest from "@/hooks/useRequest";
import { submitCampaign } from "../api/submit-campaign";
import { submissionGaps } from "../lifecycle-refusal";
import type { SubmitState } from "../review-gaps";
import { showLifecycleRefusal } from "../show-lifecycle-refusal";
import { useRecoverFromCampaignRefusal } from "../use-recover-from-campaign-refusal";

const NOTE_ID = "campaign-review-submit-note";

type Props = {
	campaignId: string;
	state: SubmitState;
	/** Called with the gaps a refused Submission reported. */
	onRefusedWithGaps: (missing: readonly string[]) => void;
};

/**
 * The Review step's Submit button and, while it is off, the note saying why.
 * On success the route reloads, so the status, tabs and editable regions update.
 */
export function SubmitCampaignAction({
	campaignId,
	state,
	onRefusedWithGaps,
}: Props) {
	const { t, i18n } = useTranslation();
	const router = useRouter();
	// The gaps list replaces the toast for CAMPAIGN_INCOMPLETE, and every other
	// refusal goes through showLifecycleRefusal.
	const { request } = useRequest(submitCampaign, { showErrorToast: false });
	const recover = useRecoverFromCampaignRefusal();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isSubmitted, setIsSubmitted] = useState(false);
	const inFlight = useRef(false);

	const submit = async () => {
		if (inFlight.current) {
			return;
		}
		inFlight.current = true;
		setIsSubmitted(false);
		setIsSubmitting(true);
		try {
			await request(campaignId);
			toast.success(t("campaigns.review.submitted"));
			setIsSubmitted(true);
			await router.invalidate();
		} catch (error) {
			const missing = submissionGaps(error);
			if (missing) {
				onRefusedWithGaps(missing);
				return;
			}
			showLifecycleRefusal(error, i18n.language);
			await recover(error);
		} finally {
			inFlight.current = false;
			setIsSubmitting(false);
		}
	};

	return (
		<div className="flex w-full flex-col gap-2 sm:ms-auto sm:w-auto sm:items-end">
			<Button
				type="button"
				className="w-full sm:w-fit"
				loading={isSubmitting}
				success={isSubmitted}
				disabled={state.isDisabled}
				aria-describedby={state.isDisabled ? NOTE_ID : undefined}
				onClick={submit}
			>
				{t("campaigns.review.submit")}
			</Button>
			{state.isDisabled ? (
				<p
					id={NOTE_ID}
					className="text-body-md text-muted-foreground sm:text-end"
				>
					{t(`campaigns.review.submitDisabled.${state.reason}`)}
				</p>
			) : null}
		</div>
	);
}
