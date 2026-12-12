import { DriverStatus } from "./driver-summary";

/** Facts an Admin compares with the Driver's ID. */
export type DriverPersonal = {
	readonly firstName: string | null;
	readonly lastName: string | null;
	readonly phone: string | null;
	readonly email: string | null;
	readonly governorate: string | null;
	readonly city: string | null;
	readonly dateOfBirth: string | null;
};

/** The car an Admin judges for eligibility. */
export type DriverVehicle = {
	readonly make: string | null;
	readonly model: string | null;
	readonly year: number | null;
	readonly bodyType: string | null;
	readonly plateNumber: string | null;
	readonly usageType: string | null;
};

/** Whether the Driver has accepted the current terms. */
export type DriverConsent = {
	readonly currentVersion: string;
	readonly acceptedVersion: string | null;
	readonly acceptedAt: string | null;
	readonly current: boolean;
};

export const DOCUMENT_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;

export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

/** A Document the Driver has not sent yet has no status from the backend. */
export const DOCUMENT_NOT_SUBMITTED = "NOT_SUBMITTED";

export const DOCUMENT_DISPLAY_STATUSES = [
	...DOCUMENT_STATUSES,
	DOCUMENT_NOT_SUBMITTED,
] as const;

/** A Document's status as the page shows it, including not submitted. */
export type DocumentDisplayStatus = (typeof DOCUMENT_DISPLAY_STATUSES)[number];

export type DocumentKind = "FILE_UPLOAD" | "STRUCTURED_FORM" | "SIGNATURE";

/** A catalog reason a Document was rejected for, labelled in both languages. */
export type RejectionReason = {
	readonly key: string;
	readonly labelAr: string;
	readonly labelEn: string;
};

/** Why a Document was rejected. Old rejections have a note and no reasons. */
export type DocumentRejection = {
	readonly reasons: readonly RejectionReason[];
	readonly note: string | null;
};

/** One item on the Driver's checklist, submitted or not. */
export type DriverDocument = {
	readonly key: string;
	readonly name: string;
	readonly kind: DocumentKind;
	readonly required: boolean;
	readonly status: DocumentStatus | null;
	readonly rejection: DocumentRejection | null;
	readonly submittedAt: string | null;
	readonly reviewedAt: string | null;
	readonly data: Record<string, unknown> | null;
	readonly url: string | null;
	readonly urlExpiresAt: string | null;
};

/** One Driver as returned by the detail endpoint and every Driver action. */
export type DriverDetail = {
	readonly id: string;
	readonly status: DriverStatus;
	readonly personal: DriverPersonal;
	readonly vehicle: DriverVehicle;
	readonly consent: DriverConsent;
	readonly documents: readonly DriverDocument[];
	/** The last submitted Review, sent back with the next one; null before the first. */
	readonly latestReviewId: string | null;
	readonly createdAt: string;
	readonly updatedAt: string;
};
