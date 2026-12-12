import { RejectionReason } from "./driver-detail";

/** The most the backend accepts in a rejection's note. */
export const REJECTION_NOTE_MAX_LENGTH = 500;

/** One Document's decision as the Admin drafted it, not yet sent. */
export type DraftDecision =
	| { readonly decision: "APPROVED" }
	| {
			readonly decision: "REJECTED";
			/** Kept with their labels so the page can show what was chosen. */
			readonly reasons: readonly RejectionReason[];
			readonly note: string;
	  };

export type DraftedRejection = Extract<DraftDecision, { decision: "REJECTED" }>;

export type DraftedDecision = DraftDecision & {
	/** The submission judged: a resubmitted Document drops the decision. */
	readonly submittedAt: string | null;
};

/** The unsent Review, by document type key. Held in the page only. */
export type ReviewDraft = Readonly<Record<string, DraftedDecision>>;

/** One decision as the Review endpoint takes it. */
export type ReviewDecision =
	| { readonly documentTypeKey: string; readonly decision: "APPROVED" }
	| {
			readonly documentTypeKey: string;
			readonly decision: "REJECTED";
			readonly reasonKeys: readonly string[];
			readonly note?: string;
	  };

export type RejectionIssue = "noReason" | "noteTooLong";

/** Why a rejection cannot be saved to the draft, or null when it can. */
export function rejectionIssue(
	reasons: readonly RejectionReason[],
	note: string,
): RejectionIssue | null {
	if (reasons.length === 0) {
		return "noReason";
	}
	return note.trim().length > REJECTION_NOTE_MAX_LENGTH ? "noteTooLong" : null;
}

export function reviewDecision(
	documentTypeKey: string,
	drafted: DraftDecision,
): ReviewDecision {
	if (drafted.decision === "APPROVED") {
		return { documentTypeKey, decision: "APPROVED" };
	}
	const note = drafted.note.trim();
	return {
		documentTypeKey,
		decision: "REJECTED",
		reasonKeys: drafted.reasons.map((reason) => reason.key),
		...(note ? { note } : {}),
	};
}
