import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DrawableSegment } from "../past-routes-logic";
import type { PastRoutesState } from "../past-routes-state";
import type { PastRoutesController } from "../use-past-routes";

const admin = vi.hoisted(() => ({
	access: {
		isSuperAdmin: false,
		roles: [{ id: "r-loc", name: "Ops" }],
		permissions: ["locations:read"] as string[],
	},
}));

const hook = vi.hoisted(() => ({
	calls: 0,
	controller: null as unknown as PastRoutesController,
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

vi.mock("../use-past-routes", () => ({
	usePastRoutes: () => {
		hook.calls += 1;
		return hook.controller;
	},
}));

vi.mock("../components/PastRouteMap", () => ({
	sessionStrokeColor: () => "#ea580c",
	PastRouteMap: ({ segments }: { segments: readonly DrawableSegment[] }) =>
		createElement(
			"div",
			{ "data-testid": "past-route-map" },
			`segments:${segments.length}`,
		),
}));

const { PastRoutesPage } = await import("./PastRoutesPage");

function makeController(
	state: PastRoutesState,
	overrides: Partial<PastRoutesController> = {},
): PastRoutesController {
	return {
		drivers: [
			{
				id: "drv-1",
				status: "APPROVED",
				firstName: "Ahmed",
				lastName: "Hassan",
				phone: "+201001234567",
				governorate: "Cairo",
				city: "Nasr City",
				createdAt: "2026-11-01T00:00:00.000Z",
				updatedAt: "2026-11-01T00:00:00.000Z",
			},
		],
		driversLoading: false,
		driversUnavailable: false,
		driverProfileId: "drv-1",
		date: "2026-11-10",
		selectedSessionId: null,
		state,
		setDriverProfileId: () => undefined,
		setDate: () => undefined,
		setSelectedSessionId: () => undefined,
		reload: () => undefined,
		...overrides,
	};
}

function renderPage(): string {
	return renderToStaticMarkup(createElement(PastRoutesPage));
}

describe("PastRoutesPage", () => {
	beforeEach(() => {
		admin.access = {
			isSuperAdmin: false,
			roles: [{ id: "r-loc", name: "Ops" }],
			permissions: ["locations:read"],
		};
		hook.calls = 0;
		hook.controller = makeController({ status: "idle" });
	});

	it("shows no access, and asks for nothing, without locations:read", () => {
		admin.access.permissions = ["drivers:read"];
		const html = renderPage();
		expect(html).toContain("admin.noAccess.permissionDenied");
		expect(hook.calls).toBe(0);
	});

	it("renders idle prompt before a Driver is picked", () => {
		hook.controller = makeController(
			{ status: "idle" },
			{ driverProfileId: "" },
		);
		const html = renderPage();
		expect(html).toContain("admin.pastRoutes.idleTitle");
		expect(html).not.toContain("past-route-map");
	});

	it("renders distinct loading state", () => {
		hook.controller = makeController({ status: "loading" });
		const html = renderPage();
		expect(html).toContain("admin.pastRoutes.title");
		expect(html).not.toContain("admin.pastRoutes.emptyTitle");
		expect(html).not.toContain("past-route-map");
	});

	it("renders distinct error state with retry action", () => {
		hook.controller = makeController({ status: "error", error: "network" });
		const html = renderPage();
		expect(html).toContain("admin.pastRoutes.loadError");
		expect(html).toContain("admin.pastRoutes.retry");
	});

	it("renders clear empty state when a day has no sessions", () => {
		hook.controller = makeController({
			status: "ready",
			data: {
				driverProfileId: "drv-1",
				firstName: "Ahmed",
				lastName: "Hassan",
				date: "2026-11-10",
				timeZone: "Africa/Cairo",
				sessions: [],
			},
		});
		const html = renderPage();
		expect(html).toContain("admin.pastRoutes.emptyTitle");
		expect(html).toContain("admin.pastRoutes.emptyDescription");
		expect(html).not.toContain("past-route-map");
	});

	it("renders sessions with start, end, endReason, and separate route segments on the map", () => {
		hook.controller = makeController({
			status: "ready",
			data: {
				driverProfileId: "drv-1",
				firstName: "Ahmed",
				lastName: "Hassan",
				date: "2026-11-10",
				timeZone: "Africa/Cairo",
				sessions: [
					{
						id: "sess-1",
						startedAt: "2026-11-10T08:00:00.000Z",
						endedAt: "2026-11-10T12:30:00.000Z",
						status: "CLOSED",
						endReason: "DRIVER",
						route: {
							segments: [
								{
									points: [
										{
											lat: 30.0444,
											lng: 31.2357,
											accuracyM: 8.5,
											speedMps: 6.2,
											headingDeg: 143,
											observedAt: "2026-11-10T08:00:10.000Z",
										},
									],
								},
								{
									points: [
										{
											lat: 30.06,
											lng: 31.25,
											accuracyM: 7.0,
											speedMps: 5.0,
											headingDeg: 90,
											observedAt: "2026-11-10T08:10:00.000Z",
										},
									],
								},
							],
						},
					},
				],
			},
		});

		const html = renderPage();
		expect(html).toContain("past-route-map");
		expect(html).toContain("segments:2");
		expect(html).toContain("admin.pastRoutes.endReason.driver");
		expect(html).toContain(
			"admin.pastRoutes.segmentCount{&quot;count&quot;:2}",
		);
	});
});
