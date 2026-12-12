import { RejectionReason } from "./driver-detail";
import { ReviewDecision } from "./review-draft";

/** What one Review decided about one Document. */
export type DriverReviewedDocument = {
	readonly documentTypeKey: string;
	readonly decision: ReviewDecision["decision"];
	/** With their current labels. Empty for an approval. */
	readonly reasons: readonly RejectionReason[];
	readonly note: string | null;
};

/** One submitted Review, kept even after a later one revises it. */
export type DriverReview = {
	readonly id: string;
	readonly submittedAt: string;
	readonly submittedBy: { readonly id: string; readonly name: string | null };
	/** Only the Documents this Review decided, in checklist order. */
	readonly decisions: readonly DriverReviewedDocument[];
};
