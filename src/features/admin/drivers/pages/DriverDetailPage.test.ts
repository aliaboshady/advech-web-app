import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DriverDetail, DriverDocument } from "../driver-detail";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

const admin = vi.hoisted(() => ({ permissions: [] as string[] }));
vi.mock("@tanstack/react-router", () => ({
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
	rejectionReason: null,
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
	createdAt: "2026-10-01T10:00:00.000Z",
	updatedAt: "2026-11-01T10:00:00.000Z",
};

const render = () =>
	renderToStaticMarkup(createElement(DriverDetailPage, { driverId: "drv-1" }));

describe("DriverDetailPage", () => {
	beforeEach(() => {
		detail.driver = omar;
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

	it("offers the Document review actions in the Document's own action area", () => {
		const area = group(render(), "admin.drivers.detail.documentActions");
		expect(area).toContain("admin.drivers.detail.approveDocument");
		expect(area).toContain("admin.drivers.detail.rejectDocument");
	});

	it("offers no actions to an Admin who may only read", () => {
		admin.permissions = ["drivers:read"];
		const html = render();
		expect(html).not.toContain('role="group"');
		expect(html).not.toContain("<button");
	});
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
