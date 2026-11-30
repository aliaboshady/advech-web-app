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
	useRouter: () => ({
		navigate: () => Promise.resolve(),
		invalidate: () => Promise.resolve(),
	}),
	useBlocker: () => ({ status: "idle" }),
	Link: ({ to, children }: { to: string; children: ReactNode }) =>
		createElement("a", { href: to }, children),
}));

// A static render sends no request and never opens the delete flow.
vi.mock("@/hooks/useRequest", () => ({
	default: () => ({
		request: () => Promise.resolve({}),
		isLoading: false,
	}),
}));
vi.mock("../api/update-zone", () => ({ updateZone: () => {} }));
vi.mock("@/lib/tokenUtils", () => ({ getAccessToken: () => "token" }));
vi.mock("../components/DeleteZoneDialog", () => ({
	DeleteZoneDialog: () => null,
}));

vi.mock("@/components/GoogleMaps/SearchBox", () => ({
	SearchBox: () => createElement("div", { "data-shape": "search" }),
}));
vi.mock("@/components/GoogleMaps/SearchController", () => ({
	SearchController: () => null,
}));

// Google Maps needs a browser; these stand-ins show what the map was given.
vi.mock("@/components/GoogleMaps/use-map-theme", () => ({
	useMapTheme: () => ({ colorScheme: "DARK", overlayColor: "orange" }),
}));
vi.mock("@vis.gl/react-google-maps", () => {
	const shape = (name: string) => (props: Record<string, unknown>) =>
		createElement(
			"div",
			{
				"data-shape": name,
				"data-editable": String(Boolean(props.editable)),
				"data-draggable": String(Boolean(props.draggable)),
				"data-radius": props.radius as number | undefined,
			},
			props.children as ReactNode,
		);
	const frame = ({ children }: { children?: ReactNode }) =>
		createElement("div", null, children);
	return {
		APIProvider: frame,
		Map: frame,
		AdvancedMarker: shape("pin"),
		Circle: shape("circle"),
		Polygon: shape("polygon"),
	};
});

const { ZoneEditPage } = await import("./ZoneEditPage");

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

function renderPage(
	zone: Zone | null,
	loadError: { code: string; message: string } | null = null,
): string {
	return renderToStaticMarkup(createElement(ZoneEditPage, { zone, loadError }));
}

function button(html: string, label: string): string {
	const found = html
		.match(/<button[\s\S]*?<\/button>/g)
		?.find((candidate) => candidate.includes(label));
	if (!found) {
		throw new Error(`No button says ${label}`);
	}
	return found;
}

describe("ZoneEditPage", () => {
	it("shows the saved name and keeps Save disabled until it changes", () => {
		const html = renderPage(cairoTower);
		expect(html).toContain('value="Cairo Tower"');
		expect(button(html, "zones.edit.save")).toMatch(/ disabled=""/);
		expect(button(html, "zones.edit.discard")).toMatch(/ disabled=""/);
		expect(button(html, "common.delete")).not.toMatch(/ disabled=""/);
	});

	it("says that changes apply to every Campaign that targets the Zone", () => {
		expect(renderPage(cairoTower)).toContain("zones.edit.appliesToCampaigns");
	});

	it("draws a Point Zone as a draggable pin and its circle", () => {
		const html = renderPage(cairoTower);
		expect(html).toContain(
			'data-shape="pin" data-editable="false" data-draggable="true"',
		);
		expect(html).toContain('data-shape="circle"');
		expect(html).toContain('data-radius="1500"');
		expect(html).toContain('aria-label="zones.edit.map.movePin"');
		expect(html).not.toContain("campaigns.targeting.removePoint");
		expect(html).not.toContain("zones.edit.polygonReadOnly");
	});

	it("offers a place search and a radius field within the Zone bounds", () => {
		const html = renderPage(cairoTower);
		expect(html).toContain('data-shape="search"');
		expect(html).toContain("zones.edit.radius");
		expect(html).toMatch(
			/<input[^>]*min="50"[^>]*max="50000"[^>]*value="1500"/,
		);
	});

	it("shows a Polygon Zone's shape read-only", () => {
		const html = renderPage(downtown);
		expect(html).toContain(
			'data-shape="polygon" data-editable="false" data-draggable="false"',
		);
		expect(html).toContain("zones.edit.polygonReadOnly");
		expect(html).not.toContain('data-shape="pin"');
		expect(html).not.toContain('data-shape="search"');
		expect(html).not.toContain('type="number"');
	});

	it("says a missing Zone is not found and links back to the library", () => {
		const html = renderPage(null, {
			code: "ZONE_NOT_FOUND",
			message: "Zone not found",
		});
		expect(html).toContain("zones.edit.notFound.title");
		expect(html).toContain('href="/zones"');
		expect(html).not.toContain("<form");
	});

	it("explains that Zones unlock after approval when the Advertiser is not approved", () => {
		const html = renderPage(null, {
			code: "ADVERTISER_NOT_APPROVED",
			message: "Advertiser is not approved",
		});
		expect(html).toContain("zones.library.notApproved.title");
		expect(html).not.toContain("<form");
	});

	it("shows any other load failure as an error", () => {
		const html = renderPage(null, {
			code: "INTERNAL",
			message: "Something broke",
		});
		expect(html).toContain('role="alert"');
		expect(html).toContain("Something broke");
		expect(html).not.toContain("zones.edit.notFound.title");
	});
});
