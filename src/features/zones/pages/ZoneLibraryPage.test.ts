import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Zone } from "../types";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	useRouter: () => ({}),
	useSearch: () => ({}),
	Link: ({
		to,
		params,
		children,
	}: {
		to: string;
		params?: { id: string };
		children: ReactNode;
	}) =>
		createElement(
			"a",
			{ href: params ? to.replace("$id", params.id) : to },
			children,
		),
}));

// A static render never opens the row menu, so the delete flow stays closed.
vi.mock("../components/DeleteZoneDialog", () => ({
	DeleteZoneDialog: () => null,
}));

const { ZoneLibraryPage } = await import("./ZoneLibraryPage");

const cairoTower: Zone = {
	id: "zone-tower",
	name: "Cairo Tower",
	kind: "CIRCLE",
	geometry: {
		type: "Point",
		coordinates: [31.224289, 30.045915],
		radiusMeters: 1500,
	},
	createdAt: "2026-11-01T09:00:00.000Z",
	updatedAt: "2026-11-20T09:00:00.000Z",
};

describe("ZoneLibraryPage", () => {
	it("shows a Point Zone's name, kind, radius and last update", () => {
		const html = renderPage({ zones: [cairoTower] });
		const row = rowContaining(html, "Cairo Tower");
		expect(row).toContain("zones.kind.point");
		expect(row).toContain("1.5 km");
		expect(row).toContain("Nov 20, 2026");
	});

	it("links each Zone's name to its edit screen", () => {
		const html = renderPage({ zones: [cairoTower, downtown] });
		expect(rowContaining(html, "Cairo Tower")).toContain(
			'href="/zones/zone-tower"',
		);
		expect(rowContaining(html, "Downtown")).toContain(
			'href="/zones/zone-downtown"',
		);
	});

	it("shows a Polygon Zone's kind and no radius", () => {
		const html = renderPage({ zones: [cairoTower, downtown] });
		const row = rowContaining(html, "Downtown");
		expect(row).toContain("zones.kind.polygon");
		expect(row).not.toMatch(/\d\s?k?m</);
		expect(row).toContain("Nov 2, 2026");
	});

	it("explains that Zones are created from a Campaign's Targeting step when there are none", () => {
		const html = renderPage({ zones: [] });
		expect(html).toContain("zones.library.empty.title");
		expect(html).toContain("zones.library.empty.description");
		expect(html).not.toContain("common.noDataTitle");
	});

	it("offers Campaigns as the first action when there are no Zones", () => {
		const html = renderPage({ zones: [] });
		expect(html).toContain("zones.library.empty.action");
		expect(html).toContain('href="/campaigns"');
		expect(html.match(/zones\.library\.empty\.action/g)).toHaveLength(1);
	});

	it("names the search filter", () => {
		const html = renderPage({ zones: [cairoTower] });
		expect(html).toContain("zones.library.filters.search");
		expect(html).not.toContain("zones.library.empty.action");
	});

	it("explains that Zones unlock after approval when the Advertiser is not approved", () => {
		const html = renderPage({
			zones: [],
			loadError: {
				code: "ADVERTISER_NOT_APPROVED",
				message: "Advertiser is not approved",
			},
		});
		expect(html).toContain("zones.library.notApproved.title");
		expect(html).toContain("zones.library.notApproved.description");
		expect(html).not.toContain("zones.library.empty.title");
		expect(html).not.toContain("zones.library.empty.action");
		expect(html).not.toContain("<table");
		expect(html).not.toContain('role="alert"');
	});
});

const downtown: Zone = {
	id: "zone-downtown",
	name: "Downtown",
	kind: "POLYGON",
	geometry: {
		type: "Polygon",
		coordinates: [
			[
				[31.23, 30.04],
				[31.25, 30.04],
				[31.25, 30.06],
				[31.23, 30.04],
			],
		],
	},
	createdAt: "2026-11-01T09:00:00.000Z",
	updatedAt: "2026-11-02T09:00:00.000Z",
};

function renderPage(props: {
	zones: Zone[];
	loadError?: { code: string; message: string } | null;
}): string {
	return renderToStaticMarkup(
		createElement(ZoneLibraryPage, {
			loadError: null,
			reload: () => {},
			...props,
		}),
	);
}

function rowContaining(html: string, text: string): string {
	const row = html
		.match(/<tr[\s\S]*?<\/tr>/g)
		?.find((candidate) => candidate.includes(text));
	if (!row) {
		throw new Error(`No row contains ${text}`);
	}
	return row;
}
