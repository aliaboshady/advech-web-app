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

export type OfferedDocument = {
	readonly document: DriverDocument;
	readonly displayName: DocumentDisplayName;
	readonly status: DocumentDisplayStatus;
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
		})),
		consentNotice: consentNotice(driver),
	};
}
