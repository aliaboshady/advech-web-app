import { AdminAccess } from "@/features/access/admin-access";
import { mayAdmin } from "@/features/access/may-admin";
import {
	DOCUMENT_NOT_SUBMITTED,
	DocumentDisplayStatus,
	DriverDetail,
	DriverDocument,
} from "./driver-detail";
import { DriverStatus } from "./driver-summary";
import {
	DraftedDecision,
	ReviewDecision,
	ReviewDraft,
	reviewDecision,
} from "./review-draft";

export const KNOWN_DOCUMENT_KEYS = [
	"NATIONAL_ID_FRONT",
	"NATIONAL_ID_BACK",
	"VEHICLE_LICENSE",
	"VEHICLE_INSURANCE",
	"DRIVING_LICENSE",
	"CRIMINAL_RECORD",
	"TAX_PAYOUT_INFO",
	"BANK_INFO",
	"DRIVER_AGREEMENT",
] as const;

export type KnownDocumentKey = (typeof KNOWN_DOCUMENT_KEYS)[number];

/** A translation key for a Document the web knows, else the backend's name. */
export type DocumentDisplayName =
	| { readonly nameKey: `admin.drivers.documents.names.${KnownDocumentKey}` }
	| { readonly name: string };

/** One field of submitted form or signature data, ready to show as text. */
export type DocumentField = {
	readonly name: string;
	readonly value: string | null;
};

/** What the Driver submitted: a file to view, a signature to draw, fields to read, or nothing yet. */
export type DocumentContent =
	| { readonly kind: "file"; readonly url: string }
	| {
			readonly kind: "signature";
			/** The signing pad's size, as an SVG view box. */
			readonly viewBox: string;
			/** One SVG path per stroke. */
			readonly paths: readonly string[];
	  }
	| { readonly kind: "fields"; readonly fields: readonly DocumentField[] }
	| null;

export type OfferedDocument = {
	readonly document: DriverDocument;
	readonly displayName: DocumentDisplayName;
	readonly status: DocumentDisplayStatus;
	readonly content: DocumentContent;
	/** Whether this Admin may decide the Document in the Review being drafted. */
	readonly canReview: boolean;
	/** The unsent decision, if it still applies to what is submitted now. */
	readonly drafted: DraftedDecision | null;
};

/** The Review being drafted: every pending Document, decided and sent at once. */
export type OfferedReview = {
	readonly isOffered: boolean;
	readonly pending: number;
	readonly decided: number;
	/** Every pending Document has a decision. */
	readonly canSubmit: boolean;
	/** Leaving the page would lose decisions. */
	readonly isUnsent: boolean;
	readonly decisions: readonly ReviewDecision[];
};

/** Why the Consent card warns, or null when Consent is current. */
export type ConsentNotice = "consentMissing" | "consentOutdated" | null;

export type DriverAction = "approve" | "reject" | "suspend" | "unsuspend";

/** What the Admin must do before the action is sent. */
export type DriverActionPrompt = "immediate" | "confirm";

export type OfferedDriverAction = {
	readonly action: DriverAction;
	readonly prompt: DriverActionPrompt;
	/** Documents that disable the action until decided. Only approve is ever blocked. */
	readonly blockedBy: readonly OfferedDocument[];
};

/** Everything the Driver page offers. The page renders this and decides nothing. */
export type DriverReviewRules = {
	readonly actions: readonly OfferedDriverAction[];
	readonly documents: readonly OfferedDocument[];
	readonly consentNotice: ConsentNotice;
	readonly review: OfferedReview;
	/** The Driver was asked for changes; pending Documents wait until they are back. */
	readonly changesRequested: boolean;
	/** An optional Document is still pending; it cannot be reviewed once the Driver is approved. */
	readonly optionalDocumentPending: boolean;
};

const knownDocumentKeys: ReadonlySet<string> = new Set(KNOWN_DOCUMENT_KEYS);

function isKnownDocumentKey(key: string): key is KnownDocumentKey {
	return knownDocumentKeys.has(key);
}

function documentDisplayName(document: DriverDocument): DocumentDisplayName {
	if (isKnownDocumentKey(document.key)) {
		return { nameKey: `admin.drivers.documents.names.${document.key}` };
	}
	const name = document.name?.trim() ?? "";
	return { name: name.length > 0 ? name : document.key };
}

function documentContent(document: DriverDocument): DocumentContent {
	if (document.url !== null && document.url.trim().length > 0) {
		return { kind: "file", url: document.url };
	}
	if (document.data !== null) {
		const signature =
			document.kind === "SIGNATURE" ? drawnSignature(document.data) : null;
		if (signature !== null) {
			return signature;
		}
		return {
			kind: "fields",
			fields: Object.entries(document.data).map(([name, value]) => ({
				name,
				value: fieldText(value),
			})),
		};
	}
	return null;
}

const VIEW_BOX = /^\s*-?[\d.]+\s+-?[\d.]+\s+([\d.]+)\s+([\d.]+)\s*$/;
/** SVG path commands and numbers only. */
const PATH_DATA = /^[MLHVCSQTAZmlhvcsqtaz\d\s.,eE+-]+$/;

/**
 * A signature as the Driver app draws it:
 * `{ signature: { format: "svg", viewBox, paths } }`.
 * Null for any other shape, which then shows as fields.
 */
function drawnSignature(data: Record<string, unknown>): DocumentContent | null {
	const signature = data.signature;
	if (typeof signature !== "object" || signature === null) {
		return null;
	}
	const { format, viewBox, paths } = signature as Record<string, unknown>;
	if (format !== "svg" || typeof viewBox !== "string") {
		return null;
	}
	const size = VIEW_BOX.exec(viewBox);
	if (size === null || !(Number(size[1]) > 0 && Number(size[2]) > 0)) {
		return null;
	}
	if (
		!Array.isArray(paths) ||
		paths.length === 0 ||
		!paths.every((path) => typeof path === "string" && PATH_DATA.test(path))
	) {
		return null;
	}
	return { kind: "signature", viewBox: viewBox.trim(), paths };
}

/** Any submitted value as text; nested values keep their structure as JSON. */
function fieldText(value: unknown): string | null {
	if (value === null || value === undefined) {
		return null;
	}
	const text =
		typeof value === "object" ? JSON.stringify(value) : String(value);
	return text.trim().length > 0 ? text : null;
}

function offeredReview(documents: readonly OfferedDocument[]): OfferedReview {
	const reviewable = documents.filter((entry) => entry.canReview);
	const decisions = reviewable.flatMap((entry) =>
		entry.drafted ? [reviewDecision(entry.document.key, entry.drafted)] : [],
	);
	return {
		isOffered: reviewable.length > 0,
		pending: reviewable.length,
		decided: decisions.length,
		canSubmit: reviewable.length > 0 && decisions.length === reviewable.length,
		isUnsent: decisions.length > 0,
		decisions,
	};
}

/**
 * Documents that stop the backend approving the Driver:
 * every required one not yet approved, and any rejected one.
 */
function approveBlockers(
	documents: readonly OfferedDocument[],
): readonly OfferedDocument[] {
	return documents.filter(
		({ document }) =>
			document.status === "REJECTED" ||
			(document.required && document.status !== "APPROVED"),
	);
}

/** Driver actions the backend accepts in each status. */
function driverActions(
	status: DriverStatus,
	documents: readonly OfferedDocument[],
): readonly OfferedDriverAction[] {
	switch (status) {
		case "PENDING_REVIEW":
			return [
				{
					action: "approve",
					prompt: "immediate",
					blockedBy: approveBlockers(documents),
				},
				{ action: "reject", prompt: "confirm", blockedBy: [] },
			];
		case "APPROVED":
			return [{ action: "suspend", prompt: "confirm", blockedBy: [] }];
		case "SUSPENDED":
			return [{ action: "unsuspend", prompt: "immediate", blockedBy: [] }];
		default:
			return [];
	}
}

function consentNotice(driver: DriverDetail): ConsentNotice {
	if (driver.consent.current) {
		return null;
	}
	return driver.consent.acceptedVersion === null
		? "consentMissing"
		: "consentOutdated";
}

/**
 * What the Driver page offers for this Driver and this Admin.
 * Permissions go through the Effective-permissions check, never Role names.
 */
export function driverReviewRules(
	driver: DriverDetail,
	access: AdminAccess | null,
	draft: ReviewDraft = {},
): DriverReviewRules {
	// In NEEDS_CHANGES the backend takes no decision on a pending Document.
	const mayReviewDocuments =
		mayAdmin(access, "documents:review") && driver.status === "PENDING_REVIEW";
	const documents = driver.documents.map((document): OfferedDocument => {
		const canReview = mayReviewDocuments && document.status === "PENDING";
		const drafted = draft[document.key];
		return {
			document,
			displayName: documentDisplayName(document),
			status: document.status ?? DOCUMENT_NOT_SUBMITTED,
			content: documentContent(document),
			canReview,
			drafted:
				canReview && drafted?.submittedAt === document.submittedAt
					? drafted
					: null,
		};
	});
	return {
		actions: mayAdmin(access, "drivers:approve")
			? driverActions(driver.status, documents)
			: [],
		documents,
		review: offeredReview(documents),
		consentNotice: consentNotice(driver),
		changesRequested: driver.status === "NEEDS_CHANGES",
		optionalDocumentPending:
			driver.status === "PENDING_REVIEW" &&
			driver.documents.some(
				(document) => !document.required && document.status === "PENDING",
			),
	};
}
