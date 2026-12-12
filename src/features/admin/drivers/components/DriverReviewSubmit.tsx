import { RefreshCwIcon, SendIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ActionError } from "../../components/ActionError";
import { ReviewActionArea } from "../../components/ReviewActionArea";
import { DriverDetail } from "../driver-detail";
import { OfferedReview } from "../driver-review-rules";
import { ReviewDrafting } from "../use-review-draft";

type DriverReviewSubmitProps = {
	/** The Driver on the page, as the decisions were made from it. */
	readonly driver: DriverDetail;
	readonly offered: OfferedReview;
	readonly review: ReviewDrafting;
	/** A Driver action is sending, so the Review waits. */
	readonly isOtherDecisionPending: boolean;
	/** The Driver's Approve is available and already the page's primary action. */
	readonly isSecondary: boolean;
};

/**
 * Sends the drafted Review, or says why it was refused.
 * A refusal stays on screen even when the reload leaves nothing to submit.
 */
export function DriverReviewSubmit({
	driver,
	offered,
	review,
	isOtherDecisionPending,
	isSecondary,
}: DriverReviewSubmitProps) {
	const { t } = useTranslation();
	if (!offered.isOffered && !review.isStale) {
		return review.error ? <ActionError message={review.error} /> : null;
	}
	return (
		<ReviewActionArea
			title={t("admin.drivers.detail.review")}
			description={t("admin.drivers.detail.reviewDescription")}
		>
			{review.error ? <ActionError message={review.error} /> : null}
			<div aria-live="polite" className="text-body-md text-muted-foreground">
				{offered.pending > 0 ? (
					<p>
						{t("admin.drivers.detail.reviewProgress", {
							decided: offered.decided,
							pending: offered.pending,
						})}
					</p>
				) : null}
				{offered.changed > 0 ? (
					<p>
						{t("admin.drivers.detail.reviewChanged", {
							changed: offered.changed,
						})}
					</p>
				) : null}
				{offered.pending === 0 && offered.changed === 0 ? (
					<p>{t("admin.drivers.detail.reviewNothingChanged")}</p>
				) : null}
			</div>
			<div className="flex flex-wrap gap-2">
				{review.isStale ? (
					<Button
						type="button"
						disabled={review.isReloading}
						onClick={() => {
							void review.reloadStale();
						}}
					>
						<RefreshCwIcon aria-hidden="true" />
						{t("admin.drivers.detail.reload")}
					</Button>
				) : (
					<Button
						type="button"
						variant={isSecondary ? "secondary" : "default"}
						disabled={
							!offered.canSubmit ||
							review.isSubmitting ||
							isOtherDecisionPending
						}
						onClick={() => {
							void review.submit(driver, offered.decisions);
						}}
					>
						<SendIcon aria-hidden="true" className="rtl:-scale-x-100" />
						{review.isSubmitting
							? t("admin.drivers.detail.acting")
							: t("admin.drivers.detail.submitReview")}
					</Button>
				)}
			</div>
		</ReviewActionArea>
	);
}
