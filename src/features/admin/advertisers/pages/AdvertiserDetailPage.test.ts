import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdvertiserDetail } from "../advertiser-detail";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({ to, children }: { to: string; children: ReactNode }) =>
		createElement("a", { href: to }, children),
}));

// Nothing is sent from a static render.
vi.mock("@/api/apiClient", () => ({ apiClient: () => Promise.resolve({}) }));
vi.mock("@/hooks/useRequest", () => ({
	default: () => ({ request: () => Promise.resolve({}), isLoading: false }),
}));

// A static render never runs the request, so the Advertiser is handed in.
const detail = vi.hoisted(() => ({ advertiser: null as unknown }));
vi.mock("../use-advertiser-detail", () => ({
	useAdvertiserDetail: () => ({
		advertiser: detail.advertiser,
		isLoading: false,
		error: undefined,
		setAdvertiser: () => {},
		reload: () => Promise.resolve(),
	}),
}));

const { AdvertiserDetailPage } = await import("./AdvertiserDetailPage");

const nileFoods: AdvertiserDetail = {
	id: "adv-1",
	status: "PENDING_REVIEW",
	reviewReason: "Send a clearer address.",
	ownerEmail: "owner@nile.example",
	company: {
		name: "Nile Foods",
		email: "hello@nile.example",
		country: "Egypt",
		city: "Cairo",
		telephone: "+20227000000",
		address: "12 Tahrir Street",
	},
	contact: {
		firstName: "Salma",
		lastName: "Nabil",
		mobile: "+201000000000",
		title: "Marketing lead",
	},
	consent: {
		complete: true,
		currentVersion: "2",
		acceptedVersion: "2",
		acceptedAt: "2026-10-01T10:00:00.000Z",
	},
	createdAt: "2026-10-01T10:00:00.000Z",
	updatedAt: "2026-11-01T10:00:00.000Z",
};

const render = () =>
	renderToStaticMarkup(
		createElement(AdvertiserDetailPage, { advertiserId: "adv-1" }),
	);

describe("AdvertiserDetailPage", () => {
	beforeEach(() => {
		detail.advertiser = nileFoods;
	});

	it("titles the page with the company name", () => {
		expect(render()).toMatch(/<h1[^>]*>Nile Foods<\/h1>/);
	});

	it("shows the status, the review reason and the company and contact facts", () => {
		const html = render();
		expect(html).toMatch(/data-status="PENDING_REVIEW"/);
		expect(html).toContain("Send a clearer address.");
		expect(html).toContain("12 Tahrir Street");
		expect(html).toContain("Salma Nabil");
	});

	it("gathers the Review actions into one named action area", () => {
		const area = actionArea(render());
		expect(area).toContain("admin.advertisers.detail.approve");
		expect(area).toContain("admin.advertisers.detail.reject");
		expect(area).toContain("admin.advertisers.detail.requestChanges");
		expect(area).not.toContain("admin.advertisers.detail.suspend");
	});

	it("has no action area when the status offers no Review action", () => {
		detail.advertiser = { ...nileFoods, status: "REGISTERED" };
		const html = render();
		expect(html).not.toContain('role="group"');
		expect(html).not.toContain("admin.advertisers.detail.actions");
	});
});

/** The markup from the group named by the actions heading to the end of its buttons. */
function actionArea(html: string): string {
	const start = html.indexOf('role="group"');
	const labelledBy = html.slice(start).match(/aria-labelledby="([^"]+)"/)?.[1];
	expect(html).toMatch(
		new RegExp(
			`id="${labelledBy}"[^>]*>admin\\.advertisers\\.detail\\.actions<`,
		),
	);
	return html.slice(start, html.lastIndexOf("</button>"));
}
