import { useState } from "react";
import { useTranslation } from "react-i18next";
import { isPermissionDenied } from "@/features/access/is-permission-denied";
import useRequest from "@/hooks/useRequest";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse } from "@/types";
import { SubmitReviewInput, submitReview } from "./api/submit-review";
import { DriverDetail, DriverDocument } from "./driver-detail";
import {
	DraftDecision,
	DraftedRejection,
	ReviewDecision,
	ReviewDraft,
} from "./review-draft";
import { reviewRefusal } from "./review-refusal";

type UseReviewDraftOptions = {
	readonly driverId: string;
	readonly onUpdated: (driver: DriverDetail) => void;
	/** Fetches the Driver again; rejects if that fails. */
	readonly reload: () => Promise<void>;
};

/**
 * Holds the Review an Admin is drafting and submits it whole.
 * A submit's response replaces the page's Driver.
 */
export function useReviewDraft({
	driverId,
	onUpdated,
	reload,
}: UseReviewDraftOptions) {
	const { t, i18n } = useTranslation();
	const [draft, setDraft] = useState<ReviewDraft>({});
	const [rejectingKey, setRejectingKey] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isReloading, setIsReloading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	/** Another Admin's Review got there first; only a reload can follow. */
	const [isStale, setIsStale] = useState(false);
	const { request } = useRequest<
		SubmitReviewInput,
		BackendResponse<DriverDetail>
	>(submitReview, { showErrorToast: false });

	const decide = (document: DriverDocument, decision: DraftDecision): void => {
		setDraft((current) => ({
			...current,
			[document.key]: { ...decision, submittedAt: document.submittedAt },
		}));
	};

	const submit = async (
		latestReviewId: string | null,
		decisions: readonly ReviewDecision[],
	): Promise<void> => {
		setError(null);
		setIsSubmitting(true);
		try {
			const result = await request({ driverId, latestReviewId, decisions });
			if (result.data) {
				setDraft({});
				onUpdated(result.data);
			}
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
		setIsReloading(true);
		try {
			await reload();
			setDraft({});
			setRejectingKey(null);
			setError(null);
			setIsStale(false);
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
		error,
		isStale,
		approve: (document: DriverDocument): void => {
			decide(document, { decision: "APPROVED" });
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
