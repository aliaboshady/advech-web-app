import { DriverDocument, RejectionReason } from "./driver-detail";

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
	/** The latest Review when it was made: a later one makes the draft stale. */
	readonly latestReviewId: string | null;
};

/** The unsent Review, by document type key. Held in the page only. */
export type ReviewDraft = Readonly<Record<string, DraftedDecision>>;

/** One decision as the Review endpoint takes it. */
export type ReviewDecision = {
	readonly documentTypeKey: string;
	/** The submission judged; the backend refuses it if since replaced. */
	readonly submittedAt?: string;
} & (
	| { readonly decision: "APPROVED" }
	| {
			readonly decision: "REJECTED";
			readonly reasonKeys: readonly string[];
			readonly note?: string;
	  }
);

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

/**
 * Whether a drafted decision differs from the one already submitted.
 * Reasons are compared as a set, and notes without surrounding space.
 */
export function changesDecision(
	document: DriverDocument,
	drafted: DraftDecision,
): boolean {
	if (document.status !== drafted.decision) {
		return true;
	}
	if (drafted.decision === "APPROVED") {
		return false;
	}
	const keys = new Set(document.rejection?.reasons.map((reason) => reason.key));
	return (
		drafted.reasons.length !== keys.size ||
		drafted.reasons.some((reason) => !keys.has(reason.key)) ||
		drafted.note.trim() !== (document.rejection?.note?.trim() ?? "")
	);
}

/** The draft with this choice. One that changes nothing is not held. */
export function draftDecision(
	draft: ReviewDraft,
	document: DriverDocument,
	decision: DraftDecision,
	latestReviewId: string | null,
): ReviewDraft {
	const { [document.key]: _replaced, ...rest } = draft;
	return changesDecision(document, decision)
		? {
				...rest,
				[document.key]: {
					...decision,
					submittedAt: document.submittedAt,
					latestReviewId,
				},
			}
		: rest;
}

/** Whether a Review was submitted after any of these decisions was drafted. */
export function draftedBeforeReview(
	draft: ReviewDraft,
	latestReviewId: string | null,
): boolean {
	return Object.values(draft).some(
		(drafted) => drafted.latestReviewId !== latestReviewId,
	);
}

export function reviewDecision(
	documentTypeKey: string,
	drafted: DraftedDecision,
): ReviewDecision {
	const judged = {
		documentTypeKey,
		...(drafted.submittedAt ? { submittedAt: drafted.submittedAt } : {}),
	};
	if (drafted.decision === "APPROVED") {
		return { ...judged, decision: "APPROVED" };
	}
	const note = drafted.note.trim();
	return {
		...judged,
		decision: "REJECTED",
		reasonKeys: drafted.reasons.map((reason) => reason.key),
		...(note ? { note } : {}),
	};
}
