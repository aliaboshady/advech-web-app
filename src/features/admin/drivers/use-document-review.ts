import { useState } from "react";
import { useTranslation } from "react-i18next";
import { isPermissionDenied } from "@/features/access/is-permission-denied";
import useRequest from "@/hooks/useRequest";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse } from "@/types";
import {
	DocumentDecision,
	ReviewDriverDocumentInput,
	reviewDriverDocument,
} from "./api/review-driver-document";
import { DriverDetail } from "./driver-detail";

/** Refusals meaning the Driver or Document changed: the page reloads the Driver. */
const STALE_DRIVER_CODES: ReadonlySet<string> = new Set([
	"DRIVER_NOT_FOUND",
	"DRIVER_DOCUMENT_NOT_FOUND",
	"DRIVER_NOT_IN_REVIEW",
	"DOCUMENT_NOT_REVIEWABLE",
	"INVALID_STATUS_TRANSITION",
]);

export type PendingDecision = {
	readonly documentKey: string;
	readonly decision: DocumentDecision;
};

type UseDocumentReviewOptions = {
	readonly driverId: string;
	readonly onUpdated: (driver: DriverDetail) => void;
	readonly onStale: () => Promise<void>;
};

/**
 * Sends one Document decision at a time.
 * The response replaces the page's Driver; a stale refusal closes the dialog and reloads.
 */
export function useDocumentReview({
	driverId,
	onUpdated,
	onStale,
}: UseDocumentReviewOptions) {
	const { i18n } = useTranslation();
	const [rejectingKey, setRejectingKey] = useState<string | null>(null);
	const [pending, setPending] = useState<PendingDecision | null>(null);
	const [error, setError] = useState<string | null>(null);
	const { request } = useRequest<
		ReviewDriverDocumentInput,
		BackendResponse<DriverDetail>
	>(reviewDriverDocument, { showErrorToast: false });

	const decide = async (
		documentKey: string,
		decision: DocumentDecision,
		reason?: string,
	): Promise<boolean> => {
		setError(null);
		setPending({ documentKey, decision });
		try {
			const result = await request({ driverId, documentKey, decision, reason });
			if (result.data) {
				onUpdated(result.data);
			}
			return true;
		} catch (caught) {
			if (!isErrorResponse(caught)) {
				if (caught instanceof Error) {
					setError(caught.message);
				}
				return false;
			}
			if (isPermissionDenied(caught)) {
				return false;
			}
			setError(resolveErrorMessage(caught, i18n.language));
			if (STALE_DRIVER_CODES.has(caught.code)) {
				setRejectingKey(null);
				await onStale();
			}
			return false;
		} finally {
			setPending(null);
		}
	};

	return {
		pending,
		error,
		rejectingKey,
		approve: (documentKey: string): void => {
			void decide(documentKey, "approve");
		},
		startReject: (documentKey: string): void => {
			setRejectingKey(documentKey);
		},
		cancelReject: (): void => {
			setRejectingKey(null);
		},
		reject: async (documentKey: string, reason: string): Promise<void> => {
			if (await decide(documentKey, "reject", reason)) {
				setRejectingKey(null);
			}
		},
	};
}

export type DocumentReview = ReturnType<typeof useDocumentReview>;
