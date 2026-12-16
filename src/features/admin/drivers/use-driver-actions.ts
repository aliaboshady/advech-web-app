import { useState } from "react";
import { useTranslation } from "react-i18next";
import { isPermissionDenied } from "@/features/access/is-permission-denied";
import useRequest from "@/hooks/useRequest";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse } from "@/types";
import { ActOnDriverInput, actOnDriver } from "./api/act-on-driver";
import { DriverDetail } from "./driver-detail";
import { DriverAction, OfferedDriverAction } from "./driver-review-rules";
import { STALE_DRIVER_CODES } from "./stale-driver-codes";

/** Driver actions that ask the Admin to confirm before sending. */
export type ConfirmedDriverAction = "reject" | "suspend";

type UseDriverActionsOptions = {
	readonly driverId: string;
	readonly onUpdated: (driver: DriverDetail) => void;
	readonly onStale: () => Promise<void>;
};

/**
 * Sends one Driver action at a time; the Admin stays on the page.
 * The response replaces the page's Driver; a stale refusal closes the dialog and reloads.
 */
export function useDriverActions({
	driverId,
	onUpdated,
	onStale,
}: UseDriverActionsOptions) {
	const { i18n } = useTranslation();
	const [confirming, setConfirming] = useState<ConfirmedDriverAction | null>(
		null,
	);
	const [pending, setPending] = useState<DriverAction | null>(null);
	const [applied, setApplied] = useState<DriverAction | null>(null);
	const [error, setError] = useState<string | null>(null);
	const { request } = useRequest<
		ActOnDriverInput,
		BackendResponse<DriverDetail>
	>(actOnDriver, { showErrorToast: false });

	const send = async (action: DriverAction): Promise<boolean> => {
		setError(null);
		setApplied(null);
		setPending(action);
		try {
			const result = await request({ driverId, action });
			if (result.data) {
				onUpdated(result.data);
			}
			setApplied(action);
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
				setConfirming(null);
				await onStale();
			}
			return false;
		} finally {
			setPending(null);
		}
	};

	return {
		pending,
		/** The last action that went through, for its button's ✓. */
		applied,
		error,
		confirming,
		/** Sends an immediate action, or opens the confirmation for the others. */
		start: (offer: OfferedDriverAction): void => {
			if (offer.prompt === "immediate") {
				void send(offer.action);
				return;
			}
			if (offer.action === "reject" || offer.action === "suspend") {
				setConfirming(offer.action);
			}
		},
		cancelConfirm: (): void => {
			setConfirming(null);
		},
		/** Resolves to whether the confirmed action went through. */
		confirm: async (): Promise<boolean> => {
			if (confirming === null) return false;
			const ok = await send(confirming);
			if (ok) {
				setConfirming(null);
			}
			return ok;
		},
	};
}

export type DriverActions = ReturnType<typeof useDriverActions>;
