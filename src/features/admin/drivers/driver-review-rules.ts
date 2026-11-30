import { AdminAccess } from "@/features/access/admin-access";
import {
	DOCUMENT_NOT_SUBMITTED,
	DocumentDisplayStatus,
	DriverDetail,
	DriverDocument,
} from "./driver-detail";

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

/** What the Driver submitted: a file to view, fields to read, or nothing yet. */
export type DocumentContent =
	| { readonly kind: "file"; readonly url: string }
	| { readonly kind: "fields"; readonly fields: readonly DocumentField[] }
	| null;

export type OfferedDocument = {
	readonly document: DriverDocument;
	readonly displayName: DocumentDisplayName;
	readonly status: DocumentDisplayStatus;
	readonly content: DocumentContent;
};

/** Why the Consent card warns, or null when Consent is current. */
export type ConsentNotice = "consentMissing" | "consentOutdated" | null;

/** Everything the Driver page offers. The page renders this and decides nothing. */
export type DriverReviewRules = {
	readonly documents: readonly OfferedDocument[];
	readonly consentNotice: ConsentNotice;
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

/** Any submitted value as text; nested values keep their structure as JSON. */
function fieldText(value: unknown): string | null {
	if (value === null || value === undefined) {
		return null;
	}
	const text =
		typeof value === "object" ? JSON.stringify(value) : String(value);
	return text.trim().length > 0 ? text : null;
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
	_access: AdminAccess | null,
): DriverReviewRules {
	return {
		documents: driver.documents.map((document) => ({
			document,
			displayName: documentDisplayName(document),
			status: document.status ?? DOCUMENT_NOT_SUBMITTED,
			content: documentContent(document),
		})),
		consentNotice: consentNotice(driver),
	};
}
