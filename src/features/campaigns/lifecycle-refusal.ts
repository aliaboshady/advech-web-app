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
	if (typeof error !== "object" || error === null || !("code" in error)) {
		return false;
	}
	const { code } = error;
	return typeof code === "string" && STALE_CAMPAIGN_CODES.has(code);
}

/**
 * The gaps a Submission was refused for (`CAMPAIGN_INCOMPLETE`'s
 * `details.missing`), or null when the failure was something else.
 */
export function submissionGaps(error: unknown): readonly string[] | null {
	if (
		typeof error !== "object" ||
		error === null ||
		!("code" in error) ||
		error.code !== "CAMPAIGN_INCOMPLETE" ||
		!("details" in error)
	) {
		return null;
	}
	const { details } = error;
	if (
		typeof details !== "object" ||
		details === null ||
		!("missing" in details) ||
		!Array.isArray(details.missing)
	) {
		return null;
	}
	return details.missing.filter(
		(code): code is string => typeof code === "string",
	);
}
