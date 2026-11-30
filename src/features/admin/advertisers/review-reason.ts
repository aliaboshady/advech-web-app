import * as Yup from "yup";

export const REVIEW_REASON_MAX_LENGTH = 1000;

export type ReviewReasonIssue = "empty" | "tooLong";

/** Why a Review reason cannot be sent, after it is trimmed. */
export function reviewReasonIssue(reason: string): ReviewReasonIssue | null {
	const trimmed = reason.trim();
	if (trimmed.length === 0) {
		return "empty";
	}
	if (trimmed.length > REVIEW_REASON_MAX_LENGTH) {
		return "tooLong";
	}
	return null;
}

/** A required Review reason: trimmed, at most 1000 characters. */
export const reviewReasonValidationSchema = Yup.object({
	reason: Yup.string()
		.test("review-reason", (value, context) => {
			const issue = reviewReasonIssue(value ?? "");
			if (issue === null) {
				return true;
			}
			return context.createError({
				message:
					issue === "empty" ? "reviewReasonEmpty" : "reviewReasonTooLong",
			});
		}),
});
