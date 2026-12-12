import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DriverDetail, DriverDocument } from "../driver-detail";

const mockI18n = vi.hoisted(() => ({ language: "en" }));
vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: mockI18n.language, dir: () => "ltr" },
	}),
}));

const admin = vi.hoisted(() => ({ permissions: [] as string[] }));
vi.mock("@tanstack/react-router", () => ({
	useBlocker: () => ({ status: "idle" }),
	useRouteContext: () => ({
		me: {
			access: {
				isSuperAdmin: false,
				roles: [],
				permissions: admin.permissions,
			},
		},
	}),
	Link: ({ to, children }: { to: string; children: ReactNode }) =>
		createElement("a", { href: to }, children),
}));

// Nothing is sent from a static render.
vi.mock("@/lib/tokenUtils", () => ({ getAccessToken: () => null }));
vi.mock("@/api/apiClient", () => ({ apiClient: () => Promise.resolve({}) }));
vi.mock("@/hooks/useRequest", () => ({
	default: () => ({ request: () => Promise.resolve({}), isLoading: false }),
}));

// A static render never runs the request, so the Driver is handed in.
const detail = vi.hoisted(() => ({ driver: null as unknown }));
vi.mock("../use-driver-detail", () => ({
	useDriverDetail: () => ({
		driver: detail.driver,
		isLoading: false,
		error: undefined,
		setDriver: () => {},
		reload: () => Promise.resolve(),
	}),
}));

const { DriverDetailPage } = await import("./DriverDetailPage");

const nationalId: DriverDocument = {
	key: "NATIONAL_ID_FRONT",
	name: "National ID (front)",
	kind: "STRUCTURED_FORM",
	required: true,
	status: "PENDING",
	rejection: null,
	submittedAt: "2026-11-01T10:00:00.000Z",
	reviewedAt: null,
	data: { idNumber: "29001010000000" },
	url: null,
	urlExpiresAt: null,
};

const omar: DriverDetail = {
	id: "drv-1",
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
		usageType: "PERSONAL",
	},
	consent: {
		currentVersion: "2",
		acceptedVersion: "2",
		acceptedAt: "2026-10-01T10:00:00.000Z",
		current: true,
	},
	documents: [nationalId],
	latestReviewId: null,
	createdAt: "2026-10-01T10:00:00.000Z",
	updatedAt: "2026-11-01T10:00:00.000Z",
};

const render = () =>
	renderToStaticMarkup(createElement(DriverDetailPage, { driverId: "drv-1" }));

describe("DriverDetailPage", () => {
	beforeEach(() => {
		detail.driver = omar;
		mockI18n.language = "en";
		admin.permissions = ["drivers:read", "drivers:approve", "documents:review"];
	});

	it("titles the page with the Driver's name", () => {
		expect(render()).toMatch(/<h1[^>]*>Omar Hassan<\/h1>/);
	});

	it("shows the status, personal details, vehicle and submitted Document", () => {
		const html = render();
		expect(html).toMatch(/data-status="PENDING_REVIEW"/);
		expect(html).toContain("Nasr City");
		expect(html).toContain("ABC 123");
		expect(html).toContain("29001010000000");
	});

	it("gathers the Driver actions into one named action area, with what blocks approval", () => {
		const area = group(render(), "admin.drivers.detail.actions");
		expect(area).toContain("admin.drivers.detail.approveBlocked");
		expect(buttonIn(area, "admin.drivers.detail.approve")).toContain(
			'disabled=""',
		);
		expect(buttonIn(area, "admin.drivers.detail.reject")).not.toContain(
			'disabled=""',
		);
	});

	it("offers an undecided choice in the pending Document's own action area", () => {
		const area = group(render(), "admin.drivers.detail.documentActions");
		for (const label of ["approveDocument", "rejectDocument"]) {
			expect(buttonIn(area, `admin.drivers.detail.${label}`)).toContain(
				'aria-pressed="false"',
			);
		}
	});

	it("keeps Submit review disabled while a pending Document is undecided", () => {
		const area = group(render(), "admin.drivers.detail.review");
		expect(buttonIn(area, "admin.drivers.detail.submitReview")).toContain(
			'disabled=""',
		);
	});

	it("shows pending Documents read-only to a Driver asked for changes", () => {
		detail.driver = { ...omar, status: "NEEDS_CHANGES" };
		const html = render();
		expect(html).toContain("admin.drivers.detail.changesRequested");
		expect(html).not.toContain("admin.drivers.detail.approveDocument");
		expect(html).not.toContain("admin.drivers.detail.submitReview");
	});

	it("starts a decided Document on its current decision", () => {
		detail.driver = { ...withDocument(rejected), status: "NEEDS_CHANGES" };
		const html = render();
		const area = group(html, "admin.drivers.detail.documentActions");
		expect(buttonIn(area, "admin.drivers.detail.rejectDocument")).toContain(
			'aria-pressed="true"',
		);
		expect(buttonIn(area, "admin.drivers.detail.approveDocument")).toContain(
			'aria-pressed="false"',
		);
		expect(area).toContain("admin.drivers.detail.editRejection");
		expect(area).not.toContain("admin.drivers.detail.undoChange");
		const submit = group(html, "admin.drivers.detail.review");
		expect(submit).toContain("admin.drivers.detail.reviewNothingChanged");
		expect(buttonIn(submit, "admin.drivers.detail.submitReview")).toContain(
			'disabled=""',
		);
	});

	it("leaves a decided Document of an approved Driver read-only", () => {
		detail.driver = { ...withDocument(rejected), status: "APPROVED" };
		const html = render();
		expect(html).not.toContain("admin.drivers.detail.rejectDocument");
		expect(html).not.toContain("admin.drivers.detail.submitReview");
	});

	it("offers no actions to an Admin who may only read", () => {
		admin.permissions = ["drivers:read"];
		const html = render();
		expect(html).not.toContain('role="group"');
		expect(html).not.toContain("<button");
	});

	it("lists every Rejection reason of a rejected Document, in English", () => {
		detail.driver = withDocument(rejected);
		const html = render();
		expect(html).toContain("admin.drivers.detail.rejectionReasons");
		expect(html).toMatch(/<li[^>]*>Image is blurry<\/li>/);
		expect(html).toMatch(/<li[^>]*>Document has expired<\/li>/);
		expect(html).not.toContain("الصورة غير واضحة");
	});

	it("lists the Rejection reasons in Arabic on an Arabic dashboard", () => {
		mockI18n.language = "ar";
		detail.driver = withDocument(rejected);
		const html = render();
		expect(html).toMatch(/<li[^>]*>الصورة غير واضحة<\/li>/);
		expect(html).toMatch(/<li[^>]*>المستند منتهي الصلاحية<\/li>/);
		expect(html).not.toContain("Image is blurry");
	});

	it("shows the note with the reasons, keeping its line breaks", () => {
		detail.driver = withDocument(rejected);
		expect(render()).toMatch(
			/<p[^>]*whitespace-pre-wrap[^>]*>Retake in daylight\nAll four corners<\/p>/,
		);
	});

	it("shows the text of a rejection made without reasons", () => {
		detail.driver = withDocument({
			...rejected,
			rejection: { reasons: [], note: "The photo is cut off" },
		});
		const html = render();
		expect(html).toContain("The photo is cut off");
		expect(html).not.toContain('<ul class="list-disc');
	});

	it("shows the reasons alone when there is no note", () => {
		detail.driver = withDocument({
			...rejected,
			rejection: { reasons: rejected.rejection?.reasons ?? [], note: null },
		});
		const html = render();
		// The block ends at the list: no empty paragraph for the missing note.
		expect(html).toMatch(/Document has expired<\/li><\/ul><\/div>/);
	});

	it("shows no rejection block on a Document that is not rejected", () => {
		for (const status of ["PENDING", "APPROVED"] as const) {
			detail.driver = withDocument({ ...rejected, status });
			const html = render();
			expect(html).not.toContain("admin.drivers.detail.rejectionReasons");
			expect(html).not.toContain("Image is blurry");
		}
	});
});

const rejected: DriverDocument = {
	...nationalId,
	status: "REJECTED",
	reviewedAt: "2026-11-02T10:00:00.000Z",
	rejection: {
		reasons: [
			{
				key: "image-blurry",
				labelAr: "الصورة غير واضحة",
				labelEn: "Image is blurry",
			},
			{
				key: "document-expired",
				labelAr: "المستند منتهي الصلاحية",
				labelEn: "Document has expired",
			},
		],
		note: "Retake in daylight\nAll four corners",
	},
};

const withDocument = (document: DriverDocument): DriverDetail => ({
	...omar,
	documents: [document],
});

/** The markup of the group whose accessible name includes this key. */
function group(html: string, name: string): string {
	const groups = html.split('role="group"').slice(1);
	const found = groups.find((part) => {
		const tag = part.slice(0, part.indexOf(">"));
		const label = tag.match(/aria-label="([^"]+)"/)?.[1];
		const ids = tag.match(/aria-labelledby="([^"]+)"/)?.[1].split(" ") ?? [];
		return (
			label === name ||
			ids.some((id) =>
				new RegExp(`id="${id}"[^>]*>${name.replaceAll(".", "\\.")}<`).test(
					html,
				),
			)
		);
	});
	if (!found) {
		throw new Error(`No group named ${name}`);
	}
	return found;
}

function buttonIn(html: string, label: string): string {
	const button = html
		.match(/<button[\s\S]*?<\/button>/g)
		?.find((candidate) => candidate.endsWith(`${label}</button>`));
	if (!button) {
		throw new Error(`No button ${label}`);
	}
	return button;
}
