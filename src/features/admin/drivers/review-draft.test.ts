import { describe, expect, it } from "vitest";
import { DriverDocument } from "./driver-detail";
import { draftDecision, draftedBeforeReview } from "./review-draft";

const approvedDocument: DriverDocument = {
	key: "NATIONAL_ID_FRONT",
	name: "National ID (front)",
	kind: "FILE_UPLOAD",
	required: true,
	status: "APPROVED",
	rejection: null,
	submittedAt: "2026-11-01T10:00:00.000Z",
	reviewedAt: "2026-11-02T10:00:00.000Z",
	data: null,
	url: null,
	urlExpiresAt: null,
};

const rejection = {
	decision: "REJECTED",
	reasons: [{ key: "image-blurry", labelAr: "", labelEn: "Image is blurry" }],
	note: "",
} as const;

describe("draftDecision", () => {
	it("keeps a change with the submission and Review it was made from", () => {
		expect(draftDecision({}, approvedDocument, rejection, "review-1")).toEqual({
			NATIONAL_ID_FRONT: {
				...rejection,
				submittedAt: "2026-11-01T10:00:00.000Z",
				latestReviewId: "review-1",
			},
		});
	});

	it("holds nothing for a choice that repeats the submitted decision", () => {
		const changed = draftDecision({}, approvedDocument, rejection, "review-1");
		expect(
			draftDecision(
				changed,
				approvedDocument,
				{ decision: "APPROVED" },
				"review-1",
			),
		).toEqual({});
	});
});

describe("draftedBeforeReview", () => {
	const draft = draftDecision({}, approvedDocument, rejection, "review-1");

	it.each([
		["the same latest Review", "review-1", false],
		["a later Review", "review-2", true],
	] as const)("with %s: %s", (_label, latestReviewId, isOutdated) => {
		expect(draftedBeforeReview(draft, latestReviewId)).toBe(isOutdated);
	});

	it("is never true of an empty draft", () => {
		expect(draftedBeforeReview({}, "review-2")).toBe(false);
	});
});
