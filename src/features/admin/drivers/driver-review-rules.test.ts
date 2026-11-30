import { describe, expect, it } from "vitest";
import { AdminAccess } from "@/features/access/admin-access";
import ar from "@/i18n/locales/ar.json";
import en from "@/i18n/locales/en.json";
import { DriverDetail, DriverDocument } from "./driver-detail";
import { driverReviewRules } from "./driver-review-rules";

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
		rejectionReason: null,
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
