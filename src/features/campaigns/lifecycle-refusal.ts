import { isNotApproved } from "@/features/onboarding/onboarding-errors";
import ar from "@/i18n/locales/ar.json";
import en from "@/i18n/locales/en.json";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { ErrorResponse } from "@/types";
import { CAMPAIGN_STATUSES, CampaignStatus } from "./types";

/**
 * Refusals that mean the Campaign's status changed elsewhere (or it is gone),
 * so the screen should reload to show the current state.
 */
const STALE_CAMPAIGN_CODES: ReadonlySet<string> = new Set([
	"CAMPAIGN_NOT_SUBMITTABLE",
	"CAMPAIGN_NOT_WITHDRAWABLE",
	"CAMPAIGN_NOT_ARCHIVABLE",
	"CAMPAIGN_NOT_DELETABLE",
	"CAMPAIGN_NOT_FOUND",
]);

/** True when a lifecycle move was refused because what the screen shows is out of date. */
export function isStaleCampaignRefusal(error: unknown): boolean {
	return isErrorResponse(error) && STALE_CAMPAIGN_CODES.has(error.code);
}

/**
 * The gaps a Submission was refused for (`CAMPAIGN_INCOMPLETE`'s
 * `details.missing`), or null when the failure was something else or named
 * no gap, so the caller shows the refusal's message instead.
 */
export function submissionGaps(error: unknown): readonly string[] | null {
	if (!isErrorResponse(error) || error.code !== "CAMPAIGN_INCOMPLETE") {
		return null;
	}
	const { details } = error;
	if (Array.isArray(details) || !details || !Array.isArray(details.missing)) {
		return null;
	}
	const missing = details.missing.filter(
		(code): code is string => typeof code === "string",
	);
	return missing.length > 0 ? missing : null;
}

/** Refusals that may carry the Campaign's current status in `details.status`. */
const STATUS_REFUSAL_CODES: ReadonlySet<string> = new Set([
	"CAMPAIGN_NOT_SUBMITTABLE",
	"CAMPAIGN_NOT_WITHDRAWABLE",
	"CAMPAIGN_NOT_ARCHIVABLE",
	"CAMPAIGN_NOT_DELETABLE",
]);

const locales = { en, ar } as const;

const isCampaignStatus = (value: unknown): value is CampaignStatus =>
	(CAMPAIGN_STATUSES as readonly unknown[]).includes(value);

/**
 * The message to show for a refused lifecycle move, or null when nothing
 * should be shown. A status refusal names the Campaign's current status when
 * the backend gives a known one.
 */
export function lifecycleRefusalMessage(
	error: unknown,
	language: string,
): string | null {
	if (error instanceof Error) {
		return error.message;
	}
	if (!isErrorResponse(error) || isNotApproved(error)) {
		return null;
	}
	const message = resolveErrorMessage(error, language);
	const status = currentStatus(error);
	if (!status) {
		return message;
	}
	const { campaigns } = language === "ar" ? locales.ar : locales.en;
	const statusNow = campaigns.lifecycle.statusNow.replace(
		"{{status}}",
		campaigns.statuses[status],
	);
	return `${message}. ${statusNow}`;
}

function currentStatus(error: ErrorResponse): CampaignStatus | null {
	const { details } = error;
	if (
		!STATUS_REFUSAL_CODES.has(error.code) ||
		Array.isArray(details) ||
		!details ||
		!isCampaignStatus(details.status)
	) {
		return null;
	}
	return details.status;
}
