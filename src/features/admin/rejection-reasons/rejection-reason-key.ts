const REJECTION_REASON_KEY_MAX_LENGTH = 64;
const REJECTION_REASON_KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type RejectionReasonKeyIssue = "empty" | "too-long" | "invalid";

export type RejectionReasonKeyMessageKey =
	| "rejectionReasonKeyRequired"
	| "rejectionReasonKeyTooLong"
	| "rejectionReasonKeyInvalid";

/**
 * Why a Rejection reason key cannot be sent.
 * The string is checked as it will be sent: this does not trim it.
 */
export function rejectionReasonKeyIssue(
	key: string,
): RejectionReasonKeyIssue | null {
	if (key.length === 0) {
		return "empty";
	}
	if (key.length > REJECTION_REASON_KEY_MAX_LENGTH) {
		return "too-long";
	}
	if (!REJECTION_REASON_KEY_PATTERN.test(key)) {
		return "invalid";
	}
	return null;
}

/** The i18n key under `errors` for a refused Rejection reason key. */
export function rejectionReasonKeyMessageKey(
	issue: RejectionReasonKeyIssue,
): RejectionReasonKeyMessageKey {
	if (issue === "empty") {
		return "rejectionReasonKeyRequired";
	}
	if (issue === "too-long") {
		return "rejectionReasonKeyTooLong";
	}
	return "rejectionReasonKeyInvalid";
}
