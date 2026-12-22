import { describe, expect, it } from "vitest";
import {
	CAIRO_TIME_ZONE,
	driverOptionLabel,
	extractDrawableSegments,
	formatCairoTime,
	PAST_ROUTES_PATH,
	sessionEndReasonKey,
	todayInCairo,
} from "./past-routes-logic";
import type { DriverScanSession } from "./types";

function makeSession(
	overrides: Partial<DriverScanSession> = {},
): DriverScanSession {
	return {
		id: "sess-1",
		startedAt: "2026-11-10T08:00:00.000Z",
		endedAt: "2026-11-10T12:30:00.000Z",
		status: "CLOSED",
		endReason: "DRIVER",
		route: { segments: [] },
		...overrides,
	};
}

describe("past-routes-logic", () => {
	it("exposes the past routes path and Cairo timezone", () => {
		expect(PAST_ROUTES_PATH).toBe("/admin/past-routes");
		expect(CAIRO_TIME_ZONE).toBe("Africa/Cairo");
	});

	it("formats today in Cairo calendar date YYYY-MM-DD", () => {
		// 2026-11-10T22:30:00Z is 2026-11-11T00:30:00 in Africa/Cairo (UTC+2 in Nov)
		const lateUtc = new Date("2026-11-10T22:30:00.000Z");
		expect(todayInCairo(lateUtc)).toBe("2026-11-11");
	});

	it("formats timestamps in Cairo time", () => {
		const formatted = formatCairoTime("2026-11-10T08:00:00.000Z", "en");
		expect(formatted).toContain("10:00");
	});

	it("maps every endReason and open session to its translation key", () => {
		expect(
			sessionEndReasonKey({
				endedAt: "2026-11-10T12:30:00.000Z",
				endReason: "DRIVER",
			}),
		).toBe("admin.pastRoutes.endReason.driver");
		expect(
			sessionEndReasonKey({
				endedAt: "2026-11-10T12:30:00.000Z",
				endReason: "NO_MOVEMENT",
			}),
		).toBe("admin.pastRoutes.endReason.noMovement");
		expect(
			sessionEndReasonKey({
				endedAt: "2026-11-10T12:30:00.000Z",
				endReason: "ABANDONED",
			}),
		).toBe("admin.pastRoutes.endReason.abandoned");
		expect(
			sessionEndReasonKey({
				endedAt: "2026-11-10T12:30:00.000Z",
				endReason: "SUSPENDED",
			}),
		).toBe("admin.pastRoutes.endReason.suspended");
		expect(sessionEndReasonKey({ endedAt: null, endReason: null })).toBe(
			"admin.pastRoutes.endReason.open",
		);
		expect(
			sessionEndReasonKey({
				endedAt: "2026-11-10T12:30:00.000Z",
				endReason: null,
			}),
		).toBe("admin.pastRoutes.endReason.unknown");
	});

	it("keeps route segments separate so gaps are never joined into one polyline", () => {
		const session = makeSession({
			id: "sess-a",
			route: {
				segments: [
					{
						points: [
							{
								lat: 30.04,
								lng: 31.23,
								accuracyM: 5,
								speedMps: 4,
								headingDeg: 90,
								observedAt: "2026-11-10T08:00:00.000Z",
							},
							{
								lat: 30.05,
								lng: 31.24,
								accuracyM: 5,
								speedMps: 4,
								headingDeg: 90,
								observedAt: "2026-11-10T08:01:00.000Z",
							},
						],
					},
					{
						points: [],
					},
					{
						points: [
							{
								lat: 30.08,
								lng: 31.27,
								accuracyM: 6,
								speedMps: 3,
								headingDeg: 180,
								observedAt: "2026-11-10T08:10:00.000Z",
							},
							{
								lat: 30.09,
								lng: 31.28,
								accuracyM: 6,
								speedMps: 3,
								headingDeg: 180,
								observedAt: "2026-11-10T08:11:00.000Z",
							},
						],
					},
				],
			},
		});

		const segments = extractDrawableSegments([session], null);
		expect(segments).toHaveLength(2);
		expect(segments[0].points).toHaveLength(2);
		expect(segments[1].points).toHaveLength(2);
		expect(segments[0].sessionIndex).toBe(0);
		expect(segments[1].sessionIndex).toBe(0);
	});

	it("filters drawable segments to the selected session when one is chosen", () => {
		const s1 = makeSession({
			id: "sess-1",
			route: {
				segments: [
					{
						points: [
							{
								lat: 30.04,
								lng: 31.23,
								accuracyM: 5,
								speedMps: 4,
								headingDeg: 90,
								observedAt: "2026-11-10T08:00:00.000Z",
							},
						],
					},
				],
			},
		});
		const s2 = makeSession({
			id: "sess-2",
			route: {
				segments: [
					{
						points: [
							{
								lat: 30.06,
								lng: 31.25,
								accuracyM: 5,
								speedMps: 4,
								headingDeg: 90,
								observedAt: "2026-11-10T10:00:00.000Z",
							},
						],
					},
				],
			},
		});

		const filtered = extractDrawableSegments([s1, s2], "sess-2");
		expect(filtered).toHaveLength(1);
		expect(filtered[0].sessionId).toBe("sess-2");
		expect(filtered[0].sessionIndex).toBe(1);
	});

	it("formats driver picker labels with name and phone fallback", () => {
		expect(
			driverOptionLabel({
				id: "d1",
				firstName: "Ahmed",
				lastName: "Hassan",
				phone: "+20100",
			}),
		).toBe("Ahmed Hassan (+20100)");
		expect(
			driverOptionLabel({
				id: "d2",
				firstName: null,
				lastName: null,
				phone: "+20101",
			}),
		).toBe("+20101");
		expect(
			driverOptionLabel({
				id: "d3",
				firstName: null,
				lastName: null,
				phone: null,
			}),
		).toBe("d3");
	});
});
