import { describe, expect, it } from "vitest";
import { AdminAccess } from "@/features/access/admin-access";
import ar from "@/i18n/locales/ar.json";
import en from "@/i18n/locales/en.json";
import { DriverDetail, DriverDocument } from "./driver-detail";
import { changeSince, driverReviewRules } from "./driver-review-rules";
import { DraftedDecision, ReviewDraft, rejectionIssue } from "./review-draft";

const reviewer: AdminAccess = {
	isSuperAdmin: false,
	roles: [],
	permissions: ["drivers:read"],
};

function aDocument(overrides: Partial<DriverDocument> = {}): DriverDocument {
	return {
		key: "NATIONAL_ID_FRONT",
		name: "National ID (front)",
		kind: "FILE_UPLOAD",
		required: true,
		status: "PENDING",
		rejection: null,
		submittedAt: "2026-11-01T10:00:00.000Z",
		reviewedAt: null,
		data: null,
		url: "https://files.example/id-front.jpg",
		urlExpiresAt: "2026-11-01T10:15:00.000Z",
		...overrides,
	};
}

function aDriver(overrides: Partial<DriverDetail> = {}): DriverDetail {
	return {
		id: "driver-1",
		status: "PENDING_REVIEW",
		personal: {
			firstName: "Omar",
			lastName: "Hassan",
			phone: "+201000000000",
			email: null,
			governorate: "Cairo",
			city: "Nasr City",
			dateOfBirth: "1990-01-01",
		},
		vehicle: {
			make: "Toyota",
			model: "Corolla",
			year: 2020,
			bodyType: "SEDAN",
			plateNumber: "ABC 123",
			usageType: "PRIVATE",
		},
		consent: {
			currentVersion: "2",
			acceptedVersion: "2",
			acceptedAt: "2026-10-01T10:00:00.000Z",
			current: true,
		},
		documents: [aDocument()],
		latestReviewId: null,
		createdAt: "2026-10-01T10:00:00.000Z",
		updatedAt: "2026-11-01T10:00:00.000Z",
		...overrides,
	};
}

describe("driverReviewRules: Document names", () => {
	it.each([
		"NATIONAL_ID_FRONT",
		"NATIONAL_ID_BACK",
		"VEHICLE_LICENSE",
		"VEHICLE_INSURANCE",
		"DRIVING_LICENSE",
		"CRIMINAL_RECORD",
		"TAX_PAYOUT_INFO",
		"BANK_INFO",
		"DRIVER_AGREEMENT",
	])("names the known %s Document with its translation key", (key) => {
		const rules = driverReviewRules(
			aDriver({ documents: [aDocument({ key, name: "Backend name" })] }),
			reviewer,
		);
		expect(rules.documents[0].displayName).toEqual({
			nameKey: `admin.drivers.documents.names.${key}`,
		});
		expect(typeof en.admin.drivers.documents.names[key as never]).toBe(
			"string",
		);
		expect(typeof ar.admin.drivers.documents.names[key as never]).toBe(
			"string",
		);
	});

	it("names a Document the web does not know with the backend's name", () => {
		const rules = driverReviewRules(
			aDriver({
				documents: [
					aDocument({ key: "PROOF_OF_ADDRESS", name: "Utility bill" }),
				],
			}),
			reviewer,
		);
		expect(rules.documents[0].displayName).toEqual({ name: "Utility bill" });
	});

	it("falls back to the key when an unknown Document has a blank name", () => {
		const rules = driverReviewRules(
			aDriver({
				documents: [aDocument({ key: "PROOF_OF_ADDRESS", name: "  " })],
			}),
			reviewer,
		);
		expect(rules.documents[0].displayName).toEqual({
			name: "PROOF_OF_ADDRESS",
		});
	});

	it("keeps every Document, in the backend's order, with the Document itself", () => {
		const front = aDocument({ key: "NATIONAL_ID_FRONT" });
		const bank = aDocument({ key: "BANK_INFO", required: false, status: null });
		const rules = driverReviewRules(
			aDriver({ documents: [front, bank] }),
			reviewer,
		);
		expect(rules.documents.map((entry) => entry.document)).toEqual([
			front,
			bank,
		]);
	});
});

describe("driverReviewRules: Document status", () => {
	it.each([
		["PENDING", "PENDING"],
		["APPROVED", "APPROVED"],
		["REJECTED", "REJECTED"],
		[null, "NOT_SUBMITTED"],
	] as const)("shows a Document with status %s as %s", (status, shown) => {
		const rules = driverReviewRules(
			aDriver({ documents: [aDocument({ status })] }),
			reviewer,
		);
		expect(rules.documents[0].status).toBe(shown);
	});
});

describe("driverReviewRules: Consent notice", () => {
	const statuses = [
		"REGISTERED",
		"IN_PROGRESS",
		"PENDING_REVIEW",
		"NEEDS_CHANGES",
		"APPROVED",
		"REJECTED",
		"SUSPENDED",
	] as const;

	it.each(
		statuses,
	)("gives no Consent notice when a %s Driver's Consent is current", (status) => {
		expect(driverReviewRules(aDriver({ status }), reviewer).consentNotice).toBe(
			null,
		);
	});

	it.each(
		statuses,
	)("warns that Consent is missing for a %s Driver who never accepted", (status) => {
		const rules = driverReviewRules(
			aDriver({
				status,
				consent: {
					currentVersion: "2",
					acceptedVersion: null,
					acceptedAt: null,
					current: false,
				},
			}),
			reviewer,
		);
		expect(rules.consentNotice).toBe("consentMissing");
	});

	it.each(
		statuses,
	)("warns that Consent is outdated for a %s Driver who accepted an older version", (status) => {
		const rules = driverReviewRules(
			aDriver({
				status,
				consent: {
					currentVersion: "2",
					acceptedVersion: "1",
					acceptedAt: "2026-01-01T10:00:00.000Z",
					current: false,
				},
			}),
			reviewer,
		);
		expect(rules.consentNotice).toBe("consentOutdated");
	});

	it("warns about Consent whatever the Admin's access", () => {
		const driver = aDriver({
			consent: {
				currentVersion: "2",
				acceptedVersion: "1",
				acceptedAt: "2026-01-01T10:00:00.000Z",
				current: false,
			},
		});
		expect(driverReviewRules(driver, null).consentNotice).toBe(
			"consentOutdated",
		);
		expect(
			driverReviewRules(driver, {
				isSuperAdmin: true,
				roles: [],
				permissions: [],
			}).consentNotice,
		).toBe("consentOutdated");
	});
});

describe("driverReviewRules: Document content", () => {
	it("offers an uploaded file by its link", () => {
		const rules = driverReviewRules(
			aDriver({
				documents: [aDocument({ url: "https://files.example/front.jpg" })],
			}),
			reviewer,
		);
		expect(rules.documents[0].content).toEqual({
			kind: "file",
			url: "https://files.example/front.jpg",
		});
	});

	it("offers nothing for a Document that was not submitted", () => {
		const rules = driverReviewRules(
			aDriver({
				documents: [aDocument({ status: null, url: null, urlExpiresAt: null })],
			}),
			reviewer,
		);
		expect(rules.documents[0].content).toBeNull();
	});

	it("offers form data as its field names and values, whatever the keys", () => {
		const rules = driverReviewRules(
			aDriver({
				documents: [
					aDocument({
						key: "BANK_INFO",
						kind: "STRUCTURED_FORM",
						url: null,
						urlExpiresAt: null,
						data: { bankName: "CIB", "IBAN number": "EG38001900050000" },
					}),
				],
			}),
			reviewer,
		);
		expect(rules.documents[0].content).toEqual({
			kind: "fields",
			fields: [
				{ name: "bankName", value: "CIB" },
				{ name: "IBAN number", value: "EG38001900050000" },
			],
		});
	});

	it.each([
		["a number", 42, "42"],
		["a yes", true, "true"],
		["a list", ["a", 1], '["a",1]'],
		[
			"a nested object",
			{ street: "Tahrir", no: 3 },
			'{"street":"Tahrir","no":3}',
		],
		["nothing", null, null],
		["a blank text", "   ", null],
	])("shows %s in form data as text", (_label, value, shown) => {
		const rules = driverReviewRules(
			aDriver({
				documents: [
					aDocument({
						kind: "SIGNATURE",
						url: null,
						urlExpiresAt: null,
						data: { field: value },
					}),
				],
			}),
			reviewer,
		);
		expect(rules.documents[0].content).toEqual({
			kind: "fields",
			fields: [{ name: "field", value: shown }],
		});
	});
});

describe("driverReviewRules: signature drawn in the Driver app", () => {
	function aSignature(signature: unknown): DriverDocument {
		return aDocument({
			key: "DRIVER_AGREEMENT",
			kind: "SIGNATURE",
			url: null,
			urlExpiresAt: null,
			data: { signature },
		});
	}

	function contentOf(document: DriverDocument) {
		return driverReviewRules(aDriver({ documents: [document] }), reviewer)
			.documents[0].content;
	}

	it("offers the strokes to draw, in the pad's own coordinates", () => {
		const content = contentOf(
			aSignature({
				format: "svg",
				viewBox: "0 0 335 220",
				paths: ["M 10.0 20.0 L 10.1 20.0 L 40.5 60.2", "M 50 60 L 70 80"],
			}),
		);
		expect(content).toEqual({
			kind: "signature",
			viewBox: "0 0 335 220",
			paths: ["M 10.0 20.0 L 10.1 20.0 L 40.5 60.2", "M 50 60 L 70 80"],
		});
	});

	it.each([
		["another format", { format: "png", viewBox: "0 0 1 1", paths: ["M 0 0"] }],
		["no strokes", { format: "svg", viewBox: "0 0 1 1", paths: [] }],
		[
			"a broken view box",
			{ format: "svg", viewBox: "0 0 wide", paths: ["M 0 0"] },
		],
		["an empty pad", { format: "svg", viewBox: "0 0 0 220", paths: ["M 0 0"] }],
		[
			"a stroke that is not a path",
			{ format: "svg", viewBox: "0 0 1 1", paths: ["<script>"] },
		],
		[
			"a stroke that is not text",
			{ format: "svg", viewBox: "0 0 1 1", paths: [3] },
		],
	])("falls back to fields for %s", (_label, signature) => {
		expect(contentOf(aSignature(signature))).toMatchObject({ kind: "fields" });
	});
});

const documentReviewer: AdminAccess = {
	isSuperAdmin: false,
	roles: [],
	permissions: ["drivers:read", "documents:review"],
};

describe("driverReviewRules: Document review", () => {
	it.each([
		["REGISTERED", false],
		["IN_PROGRESS", false],
		["PENDING_REVIEW", true],
		["NEEDS_CHANGES", true],
		["APPROVED", false],
		["REJECTED", false],
		["SUSPENDED", false],
	] as const)("in %s, a pending Document can be reviewed: %s", (status, canReview) => {
		const rules = driverReviewRules(aDriver({ status }), documentReviewer);
		expect(rules.documents[0].canReview).toBe(canReview);
	});

	it.each<[string, boolean, AdminAccess | null]>([
		["without documents:review", false, reviewer],
		[
			"with only drivers:approve",
			false,
			{ ...reviewer, permissions: ["drivers:read", "drivers:approve"] },
		],
		["with documents:review", true, documentReviewer],
		[
			"as a super Admin",
			true,
			{ isSuperAdmin: true, roles: [], permissions: [] },
		],
		["when not an Admin", false, null],
	])("%s, review is offered: %s", (_label, canReview, access) => {
		const rules = driverReviewRules(aDriver(), access);
		expect(rules.documents[0].canReview).toBe(canReview);
	});
});

const blurry = {
	key: "image-blurry",
	labelAr: "الصورة غير واضحة",
	labelEn: "Image is blurry",
};

const approved: DraftedDecision = {
	decision: "APPROVED",
	submittedAt: "2026-11-01T10:00:00.000Z",
	latestReviewId: null,
};

const rejected: DraftedDecision = {
	decision: "REJECTED",
	reasons: [blurry],
	note: "  Retake in daylight ",
	submittedAt: "2026-11-01T10:00:00.000Z",
	latestReviewId: null,
};

const front = aDocument({ key: "NATIONAL_ID_FRONT" });
const back = aDocument({ key: "NATIONAL_ID_BACK" });

describe("driverReviewRules: drafted Review", () => {
	it.each<[string, DriverDocument[], ReviewDraft, boolean, boolean, boolean]>([
		[
			"nothing submitted",
			[aDocument({ status: null })],
			{},
			false,
			false,
			false,
		],
		["nothing drafted", [front, back], {}, true, false, false],
		[
			"one of two decided",
			[front, back],
			{ NATIONAL_ID_FRONT: approved },
			true,
			false,
			true,
		],
		[
			"every pending one decided",
			[front, back],
			{ NATIONAL_ID_FRONT: approved, NATIONAL_ID_BACK: rejected },
			true,
			true,
			true,
		],
		[
			"an optional pending one left",
			[front, aDocument({ key: "BANK_INFO", required: false })],
			{ NATIONAL_ID_FRONT: approved },
			true,
			false,
			true,
		],
		[
			"decided and unsent Documents aside",
			[
				front,
				aDocument({ key: "BANK_INFO", status: "APPROVED" }),
				aDocument({ key: "DRIVING_LICENSE", status: null }),
			],
			{ NATIONAL_ID_FRONT: approved },
			true,
			true,
			true,
		],
		[
			"a draft for a Document no longer pending",
			[aDocument({ status: "APPROVED" }), back],
			{ NATIONAL_ID_FRONT: approved },
			true,
			false,
			false,
		],
		[
			"a draft of a submission since replaced",
			[aDocument({ submittedAt: "2026-11-05T10:00:00.000Z" })],
			{ NATIONAL_ID_FRONT: approved },
			true,
			false,
			false,
		],
	])("with %s", (_label, documents, draft, isOffered, canSubmit, isUnsent) => {
		const rules = driverReviewRules(
			aDriver({ documents }),
			documentReviewer,
			draft,
		);
		expect(rules.review).toMatchObject({ isOffered, canSubmit, isUnsent });
	});

	it.each([
		"REGISTERED",
		"IN_PROGRESS",
		"APPROVED",
		"REJECTED",
		"SUSPENDED",
	] as const)("offers no Review for a %s Driver, whatever was drafted", (status) => {
		const rules = driverReviewRules(aDriver({ status }), documentReviewer, {
			NATIONAL_ID_FRONT: approved,
		});
		expect(rules.review).toMatchObject({
			isOffered: false,
			canSubmit: false,
			isUnsent: false,
		});
		expect(rules.documents[0].drafted).toBeNull();
	});

	it("offers no Review without documents:review", () => {
		const rules = driverReviewRules(aDriver(), reviewer, {
			NATIONAL_ID_FRONT: approved,
		});
		expect(rules.review).toMatchObject({ isOffered: false, canSubmit: false });
	});

	it("counts what is decided out of what is pending", () => {
		const rules = driverReviewRules(
			aDriver({ documents: [front, back] }),
			documentReviewer,
			{ NATIONAL_ID_BACK: rejected },
		);
		expect(rules.review).toMatchObject({ decided: 1, pending: 2 });
		expect(rules.documents.map((entry) => entry.drafted)).toEqual([
			null,
			rejected,
		]);
	});

	it("sends each decision with its Document, reason keys and trimmed note", () => {
		const rules = driverReviewRules(
			aDriver({ documents: [front, back] }),
			documentReviewer,
			{ NATIONAL_ID_FRONT: approved, NATIONAL_ID_BACK: rejected },
		);
		expect(rules.review.decisions).toEqual([
			{
				documentTypeKey: "NATIONAL_ID_FRONT",
				decision: "APPROVED",
				submittedAt: "2026-11-01T10:00:00.000Z",
			},
			{
				documentTypeKey: "NATIONAL_ID_BACK",
				decision: "REJECTED",
				reasonKeys: ["image-blurry"],
				note: "Retake in daylight",
				submittedAt: "2026-11-01T10:00:00.000Z",
			},
		]);
	});

	it("leaves a blank note out", () => {
		const rules = driverReviewRules(aDriver(), documentReviewer, {
			NATIONAL_ID_FRONT: { ...rejected, note: "  \n " },
		});
		expect(rules.review.decisions[0]).not.toHaveProperty("note");
	});
});

const expired = {
	key: "document-expired",
	labelAr: "المستند منتهي الصلاحية",
	labelEn: "Document has expired",
};

const DOCUMENT_STATES = ["PENDING", "APPROVED", "REJECTED", null] as const;

describe("driverReviewRules: what can be decided, by Driver and Document status", () => {
	/** In the order of DOCUMENT_STATES: a first decision, a revision or nothing. */
	const table = [
		["REGISTERED", ["no", "no", "no", "no"]],
		["IN_PROGRESS", ["no", "no", "no", "no"]],
		["PENDING_REVIEW", ["decide", "revise", "revise", "no"]],
		["NEEDS_CHANGES", ["decide", "revise", "revise", "no"]],
		["APPROVED", ["no", "no", "no", "no"]],
		["REJECTED", ["no", "no", "no", "no"]],
		["SUSPENDED", ["no", "no", "no", "no"]],
	] as const;

	it.each(
		table.flatMap(([status, offers]) =>
			DOCUMENT_STATES.map(
				(documentStatus, index) =>
					[status, documentStatus, offers[index]] as const,
			),
		),
	)("%s Driver, %s Document: %s", (status, documentStatus, offer) => {
		const [entry] = driverReviewRules(
			aDriver({
				status,
				documents: [aDocument({ status: documentStatus })],
			}),
			documentReviewer,
		).documents;
		expect({
			canReview: entry.canReview,
			isRevision: entry.isRevision,
		}).toEqual({
			canReview: offer !== "no",
			isRevision: offer === "revise",
		});
	});

	it("offers no revision without documents:review", () => {
		const rules = driverReviewRules(
			aDriver({ documents: [aDocument({ status: "APPROVED" })] }),
			reviewer,
		);
		expect(rules.documents[0].canReview).toBe(false);
		expect(rules.review.isOffered).toBe(false);
	});
});

describe("driverReviewRules: revisions", () => {
	const wasApproved = aDocument({
		key: "NATIONAL_ID_FRONT",
		status: "APPROVED",
	});
	const wasRejected = aDocument({
		key: "NATIONAL_ID_BACK",
		status: "REJECTED",
		rejection: { reasons: [blurry, expired], note: "Retake it" },
	});
	const reworded = (
		reasons: (typeof blurry)[],
		note: string,
	): DraftedDecision => ({
		decision: "REJECTED",
		reasons,
		note,
		submittedAt: "2026-11-01T10:00:00.000Z",
		latestReviewId: null,
	});

	it.each<[string, DriverDocument, DraftedDecision, boolean]>([
		["an approved Document approved again", wasApproved, approved, false],
		["an approved Document rejected", wasApproved, rejected, true],
		["a rejected Document approved", wasRejected, approved, true],
		[
			"the same reasons and note, in another order",
			wasRejected,
			reworded([expired, blurry], " Retake it "),
			false,
		],
		["a reason fewer", wasRejected, reworded([blurry], "Retake it"), true],
		[
			"another note",
			wasRejected,
			reworded([blurry, expired], "In daylight"),
			true,
		],
		["the note removed", wasRejected, reworded([blurry, expired], ""), true],
	])("compares %s with what was submitted", (_label, document, drafted, isChanged) => {
		const rules = driverReviewRules(
			aDriver({ status: "NEEDS_CHANGES", documents: [document] }),
			documentReviewer,
			{ [document.key]: drafted },
		);
		expect(rules.documents[0].drafted).toEqual(isChanged ? drafted : null);
		expect(rules.review).toMatchObject({
			changed: isChanged ? 1 : 0,
			canSubmit: isChanged,
			isUnsent: isChanged,
		});
	});

	it("selects the current decision until a change is drafted", () => {
		const driver = aDriver({ documents: [wasApproved, wasRejected, front] });
		const before = driverReviewRules(driver, documentReviewer);
		expect(before.documents.map((entry) => entry.selected)).toEqual([
			"APPROVED",
			"REJECTED",
			null,
		]);
		const after = driverReviewRules(driver, documentReviewer, {
			NATIONAL_ID_BACK: approved,
		});
		expect(after.documents[1].selected).toBe("APPROVED");
	});

	const pending = aDocument({ key: "DRIVING_LICENSE" });

	it.each<[string, "PENDING_REVIEW" | "NEEDS_CHANGES", ReviewDraft, boolean]>([
		["PENDING_REVIEW, nothing drafted", "PENDING_REVIEW", {}, false],
		[
			"PENDING_REVIEW, a change but a pending Document undecided",
			"PENDING_REVIEW",
			{ NATIONAL_ID_BACK: approved },
			false,
		],
		[
			"PENDING_REVIEW, the pending Document decided and no change",
			"PENDING_REVIEW",
			{ DRIVING_LICENSE: approved },
			true,
		],
		[
			"PENDING_REVIEW, a change and the pending Document decided",
			"PENDING_REVIEW",
			{ NATIONAL_ID_BACK: approved, DRIVING_LICENSE: approved },
			true,
		],
		["NEEDS_CHANGES, nothing drafted", "NEEDS_CHANGES", {}, false],
		[
			"NEEDS_CHANGES, a change while a Document is pending",
			"NEEDS_CHANGES",
			{ NATIONAL_ID_BACK: approved },
			false,
		],
		[
			"NEEDS_CHANGES, only the pending Document drafted",
			"NEEDS_CHANGES",
			{ DRIVING_LICENSE: approved },
			true,
		],
	])("decides whether to enable Submit for %s", (_label, status, draft, canSubmit) => {
		const rules = driverReviewRules(
			aDriver({ status, documents: [wasApproved, wasRejected, pending] }),
			documentReviewer,
			draft,
		);
		expect(rules.review.canSubmit).toBe(canSubmit);
	});

	it("sends only the changed Documents", () => {
		const rules = driverReviewRules(
			aDriver({
				status: "NEEDS_CHANGES",
				documents: [wasApproved, wasRejected, pending],
			}),
			documentReviewer,
			{
				NATIONAL_ID_FRONT: approved,
				NATIONAL_ID_BACK: reworded([blurry], "Retake it"),
				DRIVING_LICENSE: approved,
			},
		);
		expect(rules.review.decisions).toEqual([
			{
				documentTypeKey: "NATIONAL_ID_BACK",
				decision: "REJECTED",
				reasonKeys: ["image-blurry"],
				note: "Retake it",
				submittedAt: "2026-11-01T10:00:00.000Z",
			},
			{
				documentTypeKey: "DRIVING_LICENSE",
				decision: "APPROVED",
				submittedAt: "2026-11-01T10:00:00.000Z",
			},
		]);
	});

	it("drops a revision of a submission since replaced", () => {
		const rules = driverReviewRules(
			aDriver({
				documents: [
					aDocument({
						status: "APPROVED",
						submittedAt: "2026-11-05T10:00:00.000Z",
					}),
				],
			}),
			documentReviewer,
			{ NATIONAL_ID_FRONT: rejected },
		);
		expect(rules.documents[0].drafted).toBeNull();
		expect(rules.review.isUnsent).toBe(false);
	});
});

describe("changeSince", () => {
	const seen = aDriver({
		latestReviewId: "review-1",
		documents: [front, back],
	});

	it.each<[string, DriverDetail, "review" | "documents" | null]>([
		["nothing moved", seen, null],
		[
			"only the signed link renewed",
			{
				...seen,
				documents: [{ ...front, url: "https://files.example/new" }, back],
			},
			null,
		],
		["a later Review", { ...seen, latestReviewId: "review-2" }, "review"],
		[
			"a status changed",
			{ ...seen, documents: [front, { ...back, status: "REJECTED" }] },
			"documents",
		],
		[
			"a Document resubmitted",
			{
				...seen,
				documents: [
					{ ...front, submittedAt: "2026-11-05T10:00:00.000Z" },
					back,
				],
			},
			"documents",
		],
		["a Document gone", { ...seen, documents: [front] }, "documents"],
		[
			"a Document added",
			{
				...seen,
				documents: [front, back, aDocument({ key: "BANK_INFO" })],
			},
			"documents",
		],
	])("sees %s", (_label, latest, change) => {
		expect(changeSince(seen, latest)).toBe(change);
	});
});

describe("rejectionIssue", () => {
	it.each([
		["no reason", [], "", "noReason"],
		["a reason", [blurry], "", null],
		["a 500-character note", [blurry], ` ${"a".repeat(500)} `, null],
		["a longer note", [blurry], "a".repeat(501), "noteTooLong"],
	] as const)("with %s", (_label, reasons, note, issue) => {
		expect(rejectionIssue(reasons, note)).toBe(issue);
	});
});

describe("driverReviewRules: changes requested notice", () => {
	it.each([
		["REGISTERED", false],
		["IN_PROGRESS", false],
		["PENDING_REVIEW", false],
		["NEEDS_CHANGES", true],
		["APPROVED", false],
		["REJECTED", false],
		["SUSPENDED", false],
	] as const)("in %s, says changes were requested: %s", (status, shown) => {
		const rules = driverReviewRules(aDriver({ status }), reviewer);
		expect(rules.changesRequested).toBe(shown);
	});
});

const driverApprover: AdminAccess = {
	isSuperAdmin: false,
	roles: [],
	permissions: ["drivers:read", "drivers:approve"],
};

describe("driverReviewRules: Driver actions", () => {
	it.each([
		["REGISTERED", []],
		["IN_PROGRESS", []],
		[
			"PENDING_REVIEW",
			[
				["approve", "immediate"],
				["reject", "confirm"],
			],
		],
		["NEEDS_CHANGES", []],
		["APPROVED", [["suspend", "confirm"]]],
		["REJECTED", []],
		["SUSPENDED", [["unsuspend", "immediate"]]],
	] as const)("in %s, offers %j", (status, offered) => {
		const rules = driverReviewRules(
			aDriver({ status, documents: [aDocument({ status: "APPROVED" })] }),
			driverApprover,
		);
		expect(rules.actions.map((entry) => [entry.action, entry.prompt])).toEqual(
			offered,
		);
	});

	it.each<[string, AdminAccess | null, boolean]>([
		["without drivers:approve", reviewer, false],
		["with only documents:review", documentReviewer, false],
		["with drivers:approve", driverApprover, true],
		[
			"as a super Admin",
			{ isSuperAdmin: true, roles: [], permissions: [] },
			true,
		],
		["when not an Admin", null, false],
	])("%s, Driver actions are offered: %s", (_label, access, offered) => {
		for (const status of ["PENDING_REVIEW", "APPROVED", "SUSPENDED"] as const) {
			const rules = driverReviewRules(aDriver({ status }), access);
			expect(rules.actions.length > 0).toBe(offered);
		}
	});
});

describe("driverReviewRules: optional Document pending notice", () => {
	const optionalPending = [
		aDocument({ key: "NATIONAL_ID_FRONT", status: "APPROVED" }),
		aDocument({ key: "BANK_INFO", required: false, status: "PENDING" }),
	];

	it.each([
		["REGISTERED", false],
		["IN_PROGRESS", false],
		["PENDING_REVIEW", true],
		["NEEDS_CHANGES", false],
		["APPROVED", false],
		["REJECTED", false],
		["SUSPENDED", false],
	] as const)("in %s, warns that an optional Document is pending: %s", (status, shown) => {
		const rules = driverReviewRules(
			aDriver({ status, documents: optionalPending }),
			reviewer,
		);
		expect(rules.optionalDocumentPending).toBe(shown);
	});

	it.each([
		["approved", "APPROVED"],
		["rejected", "REJECTED"],
		["not submitted", null],
	] as const)("does not warn when the optional Document is %s", (_label, status) => {
		const rules = driverReviewRules(
			aDriver({
				documents: [aDocument({ key: "BANK_INFO", required: false, status })],
			}),
			reviewer,
		);
		expect(rules.optionalDocumentPending).toBe(false);
	});

	it("does not warn about a pending required Document", () => {
		const rules = driverReviewRules(
			aDriver({ documents: [aDocument({ status: "PENDING" })] }),
			reviewer,
		);
		expect(rules.optionalDocumentPending).toBe(false);
	});
});

describe("driverReviewRules: approve blockers", () => {
	function blockersOf(documents: DriverDocument[]): string[] {
		const rules = driverReviewRules(
			aDriver({ status: "PENDING_REVIEW", documents }),
			driverApprover,
		);
		const approve = rules.actions.find((entry) => entry.action === "approve");
		return approve?.blockedBy.map((entry) => entry.document.key) ?? [];
	}

	it("lets approve through when every required Document is approved", () => {
		expect(
			blockersOf([
				aDocument({ key: "NATIONAL_ID_FRONT", status: "APPROVED" }),
				aDocument({ key: "NATIONAL_ID_BACK", status: "APPROVED" }),
			]),
		).toEqual([]);
	});

	it.each([
		["pending", "PENDING"],
		["not submitted", null],
		["rejected", "REJECTED"],
	] as const)("blocks approve on a %s required Document", (_label, status) => {
		expect(
			blockersOf([
				aDocument({ key: "NATIONAL_ID_FRONT", status: "APPROVED" }),
				aDocument({ key: "NATIONAL_ID_BACK", status }),
			]),
		).toEqual(["NATIONAL_ID_BACK"]);
	});

	it("blocks approve on a rejected optional Document", () => {
		expect(
			blockersOf([
				aDocument({ key: "NATIONAL_ID_FRONT", status: "APPROVED" }),
				aDocument({ key: "BANK_INFO", required: false, status: "REJECTED" }),
			]),
		).toEqual(["BANK_INFO"]);
	});

	it.each([
		["pending", "PENDING"],
		["not submitted", null],
	] as const)("never blocks approve on a %s optional Document", (_label, status) => {
		expect(
			blockersOf([
				aDocument({ key: "NATIONAL_ID_FRONT", status: "APPROVED" }),
				aDocument({ key: "BANK_INFO", required: false, status }),
			]),
		).toEqual([]);
	});

	it("lists every blocking Document in the checklist's order", () => {
		expect(
			blockersOf([
				aDocument({ key: "NATIONAL_ID_FRONT", status: "PENDING" }),
				aDocument({ key: "NATIONAL_ID_BACK", status: "APPROVED" }),
				aDocument({ key: "DRIVING_LICENSE", status: null }),
			]),
		).toEqual(["NATIONAL_ID_FRONT", "DRIVING_LICENSE"]);
	});

	it("does not block approve on outdated Consent", () => {
		const rules = driverReviewRules(
			aDriver({
				documents: [aDocument({ status: "APPROVED" })],
				consent: {
					currentVersion: "2",
					acceptedVersion: "1",
					acceptedAt: "2026-01-01T10:00:00.000Z",
					current: false,
				},
			}),
			driverApprover,
		);
		expect(rules.actions[0]).toMatchObject({
			action: "approve",
			blockedBy: [],
		});
	});

	it("never blocks reject, suspend or unsuspend", () => {
		const blocking = [aDocument({ status: "REJECTED" })];
		for (const status of ["PENDING_REVIEW", "APPROVED", "SUSPENDED"] as const) {
			const rules = driverReviewRules(
				aDriver({ status, documents: blocking }),
				driverApprover,
			);
			for (const entry of rules.actions.filter(
				(offer) => offer.action !== "approve",
			)) {
				expect(entry.blockedBy).toEqual([]);
			}
		}
	});
});
