import { useState } from "react";
import { useTranslation } from "react-i18next";
import { isPermissionDenied } from "@/features/access/is-permission-denied";
import useRequest from "@/hooks/useRequest";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse } from "@/types";
import { getDriver } from "./api/get-driver";
import { SubmitReviewInput, submitReview } from "./api/submit-review";
import { DriverDetail, DriverDocument } from "./driver-detail";
import { changeSince } from "./driver-review-rules";
import {
	DraftDecision,
	DraftedRejection,
	draftDecision,
	draftedBeforeReview,
	ReviewDecision,
	ReviewDraft,
} from "./review-draft";
import { reviewRefusal } from "./review-refusal";

type UseReviewDraftOptions = {
	readonly driverId: string;
	/** The latest Review of the Driver on the page. */
	readonly latestReviewId: string | null;
	readonly onUpdated: (driver: DriverDetail) => void;
	/** Fetches the Driver again; rejects if that fails. */
	readonly reload: () => Promise<void>;
};

/**
 * Holds the Review an Admin is drafting and submits it whole.
 * The Driver is fetched again first, so nothing is sent over changes unseen.
 * A submit's response replaces the page's Driver.
 */
export function useReviewDraft({
	driverId,
	latestReviewId,
	onUpdated,
	reload,
}: UseReviewDraftOptions) {
	const { t, i18n } = useTranslation();
	const [draft, setDraft] = useState<ReviewDraft>({});
	const [rejectingKey, setRejectingKey] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isReloading, setIsReloading] = useState(false);
	// The last submit or reload went through, for its button's ✓.
	const [isSubmitted, setIsSubmitted] = useState(false);
	const [isReloaded, setIsReloaded] = useState(false);
	const [error, setError] = useState<string | null>(null);
	/** Another Admin's Review got there first; only a reload can follow. */
	const [isStale, setIsStale] = useState(false);
	const { request } = useRequest<
		SubmitReviewInput,
		BackendResponse<DriverDetail>
	>(submitReview, { showErrorToast: false });
	const { request: fetchDriver } = useRequest<
		string,
		BackendResponse<DriverDetail>
	>(getDriver, { showErrorToast: false });

	const decide = (document: DriverDocument, decision: DraftDecision): void => {
		setDraft((current) =>
			draftDecision(current, document, decision, latestReviewId),
		);
	};

	/** The page keeps the draft in view until the Admin reloads. */
	const promptReload = (): void => {
		setError(t("errors.REVIEW_STALE"));
		setIsStale(true);
	};

	/** `seen` is the Driver the decisions were made from. */
	const submit = async (
		seen: DriverDetail,
		decisions: readonly ReviewDecision[],
	): Promise<void> => {
		setError(null);
		// A refused action may have refetched the Driver under the draft.
		if (draftedBeforeReview(draft, seen.latestReviewId)) {
			promptReload();
			return;
		}
		setIsSubmitted(false);
		setIsSubmitting(true);
		try {
			const latest = (await fetchDriver(driverId)).data;
			if (!latest) {
				setError(t("admin.drivers.detail.loadError"));
				return;
			}
			const change = changeSince(seen, latest);
			if (change === "review") {
				promptReload();
				return;
			}
			if (change === "documents") {
				onUpdated(latest);
				setError(t("admin.drivers.detail.documentsChanged"));
				return;
			}
			const result = await request({
				driverId,
				latestReviewId: seen.latestReviewId,
				decisions,
			});
			if (result.data) {
				setDraft({});
				onUpdated(result.data);
			}
			setIsSubmitted(true);
		} catch (caught) {
			if (!isErrorResponse(caught)) {
				if (caught instanceof Error) {
					setError(caught.message);
				}
				return;
			}
			if (isPermissionDenied(caught)) {
				return;
			}
			setError(resolveErrorMessage(caught, i18n.language));
			const refusal = reviewRefusal(caught.code);
			if (refusal === "promptReload") {
				setIsStale(true);
			}
			if (refusal === "reload") {
				// The draft stays; the rules drop what no longer applies.
				setRejectingKey(null);
				await reload().catch(() => undefined);
			}
		} finally {
			setIsSubmitting(false);
		}
	};

	/** Fetches the newer Review's outcome; the Admin then decides again. */
	const reloadStale = async (): Promise<void> => {
		setIsReloaded(false);
		setIsReloading(true);
		try {
			await reload();
			setDraft({});
			setRejectingKey(null);
			setError(null);
			setIsStale(false);
			setIsReloaded(true);
		} catch {
			// The prompt stays, so the Admin can try again.
			setError(t("admin.drivers.detail.loadError"));
		} finally {
			setIsReloading(false);
		}
	};

	return {
		draft,
		rejectingKey,
		isSubmitting,
		isReloading,
		isSubmitted,
		isReloaded,
		error,
		isStale,
		approve: (document: DriverDocument): void => {
			decide(document, { decision: "APPROVED" });
		},
		discard: (documentKey: string): void => {
			setDraft(({ [documentKey]: _discarded, ...rest }) => rest);
		},
		startReject: (documentKey: string): void => {
			setRejectingKey(documentKey);
		},
		cancelReject: (): void => {
			setRejectingKey(null);
		},
		reject: (document: DriverDocument, rejection: DraftedRejection): void => {
			decide(document, rejection);
			setRejectingKey(null);
		},
		submit,
		reloadStale,
	};
}

export type ReviewDrafting = ReturnType<typeof useReviewDraft>;
