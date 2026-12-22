import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LiveMapState } from "../live-map-state";
import type { LiveDriver } from "../types";
import type { LiveMapController } from "../use-live-map";

const admin = vi.hoisted(() => ({
	access: {
		isSuperAdmin: false,
		roles: [{ id: "r-loc", name: "Ops" }],
		permissions: ["locations:read"] as string[],
	},
}));

const hook = vi.hoisted(() => ({
	calls: 0,
	controller: null as unknown as LiveMapController,
}));

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, unknown>) =>
			options ? `${key}${JSON.stringify(options)}` : key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	useRouteContext: () => ({ me: { access: admin.access } }),
}));

vi.mock("../use-live-map", () => ({
	useLiveMap: () => {
		hook.calls += 1;
		return hook.controller;
	},
}));

vi.mock("../components/LiveDriverMap", () => ({
	LiveDriverMap: ({ drivers }: { drivers: readonly LiveDriver[] }) =>
		createElement(
			"div",
			{ "data-testid": "live-driver-map" },
			drivers.map((d) => `${d.firstName} ${d.lastName}`).join(","),
		),
}));

const { LiveMapPage } = await import("./LiveMapPage");

const NOW = new Date("2026-12-18T09:15:00.000Z");

function makeDriver(overrides: Partial<LiveDriver> = {}): LiveDriver {
	return {
		driverProfileId: "drv-1",
		firstName: "Ahmed",
		lastName: "Hassan",
		sessionId: "sess-1",
		sessionStartedAt: "2026-12-18T08:00:00.000Z",
		position: {
			lat: 30.0444,
			lng: 31.2357,
			accuracyM: 8.5,
			observedAt: "2026-12-18T09:14:50.000Z",
			receivedAt: "2026-12-18T09:15:00.000Z",
		},
		...overrides,
	};
}

function makeController(state: LiveMapState): LiveMapController {
	return {
		state,
		now: NOW,
		reload: () => undefined,
	};
}

function renderPage(): string {
	return renderToStaticMarkup(createElement(LiveMapPage));
}

describe("LiveMapPage", () => {
	beforeEach(() => {
		admin.access = {
			isSuperAdmin: false,
			roles: [{ id: "r-loc", name: "Ops" }],
			permissions: ["locations:read"],
		};
		hook.calls = 0;
		hook.controller = makeController({
			status: "ready",
			drivers: [],
			error: null,
			lastUpdatedAt: NOW,
			isRefreshing: false,
			refreshError: null,
		});
	});

	it("shows no access, and asks for nothing, without locations:read", () => {
		admin.access.permissions = ["drivers:read"];
		const html = renderPage();
		expect(html).toContain("admin.noAccess.permissionDenied");
		expect(hook.calls).toBe(0);
	});

	it("renders distinct loading state", () => {
		hook.controller = makeController({
			status: "loading",
			drivers: [],
			error: null,
			lastUpdatedAt: null,
			isRefreshing: false,
			refreshError: null,
		});
		const html = renderPage();
		expect(html).toContain("admin.liveMap.title");
		expect(html).not.toContain("admin.liveMap.emptyTitle");
		expect(html).not.toContain("live-driver-map");
	});

	it("renders distinct error state with retry action", () => {
		hook.controller = makeController({
			status: "error",
			drivers: [],
			error: "network",
			lastUpdatedAt: null,
			isRefreshing: false,
			refreshError: null,
		});
		const html = renderPage();
		expect(html).toContain("admin.liveMap.loadError");
		expect(html).toContain("admin.liveMap.retry");
	});

	it("renders distinct empty state when no Drivers have an open Scan Session", () => {
		const html = renderPage();
		expect(html).toContain("admin.liveMap.emptyTitle");
		expect(html).toContain("admin.liveMap.emptyDescription");
	});

	it("renders located Drivers on the map, stale summary, and unlocated Drivers separately", () => {
		hook.controller = makeController({
			status: "ready",
			drivers: [
				makeDriver({ driverProfileId: "drv-fresh" }),
				makeDriver({
					driverProfileId: "drv-stale",
					firstName: "Mona",
					lastName: "Ali",
					position: {
						lat: 30.05,
						lng: 31.24,
						accuracyM: 10,
						observedAt: "2026-12-18T09:05:00.000Z",
						receivedAt: "2026-12-18T09:14:55.000Z",
					},
				}),
				makeDriver({
					driverProfileId: "drv-nopos",
					firstName: "Omar",
					lastName: "Saeed",
					position: null,
				}),
			],
			error: null,
			lastUpdatedAt: NOW,
			isRefreshing: false,
			refreshError: null,
		});

		const html = renderPage();
		expect(html).toContain("live-driver-map");
		expect(html).toContain("Ahmed Hassan");
		expect(html).toContain("Mona Ali");
		expect(html).toContain("admin.liveMap.staleSummary{&quot;count&quot;:1}");
		expect(html).toContain("admin.liveMap.noPositionTitle");
		expect(html).toContain("Omar Saeed");
	});
});
