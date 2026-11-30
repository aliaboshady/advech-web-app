import { useRouter } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { isNotApproved } from "@/features/onboarding/onboarding-errors";
import useRequest from "@/hooks/useRequest";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { submitCampaign } from "../api/submit-campaign";
import { isStaleCampaignRefusal, submissionGaps } from "../lifecycle-refusal";
import type { SubmitState } from "../review-gaps";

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
	// The gaps list replaces the generic toast for CAMPAIGN_INCOMPLETE,
	// so this request shows its own messages.
	const { request } = useRequest(submitCampaign, { showErrorToast: false });
	const [isSubmitting, setIsSubmitting] = useState(false);
	const inFlight = useRef(false);

	const showRefusal = (error: unknown) => {
		if (isErrorResponse(error)) {
			if (!isNotApproved(error)) {
				toast.error(resolveErrorMessage(error, i18n.language));
			}
		} else if (error instanceof Error) {
			toast.error(error.message);
		}
	};

	const submit = async () => {
		if (inFlight.current) {
			return;
		}
		inFlight.current = true;
		setIsSubmitting(true);
		try {
			await request(campaignId);
			toast.success(t("campaigns.review.submitted"));
			await router.invalidate();
		} catch (error) {
			const missing = submissionGaps(error);
			if (missing) {
				onRefusedWithGaps(missing);
				return;
			}
			showRefusal(error);
			if (isErrorResponse(error) && error.code === "CAMPAIGN_NOT_FOUND") {
				await router.navigate({ to: "/campaigns" });
			} else if (isStaleCampaignRefusal(error)) {
				await router.invalidate();
			}
		} finally {
			inFlight.current = false;
			setIsSubmitting(false);
		}
	};

	return (
		<div className="flex flex-col items-end gap-2">
			<Button
				type="button"
				disabled={state.isDisabled || isSubmitting}
				aria-busy={isSubmitting || undefined}
				aria-describedby={state.isDisabled ? NOTE_ID : undefined}
				onClick={submit}
			>
				{isSubmitting
					? t("campaigns.review.submitting")
					: t("campaigns.review.submit")}
			</Button>
			{state.isDisabled ? (
				<p id={NOTE_ID} className="text-body-md text-muted-foreground">
					{t(`campaigns.review.submitDisabled.${state.reason}`)}
				</p>
			) : null}
		</div>
	);
}
