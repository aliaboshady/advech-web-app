import { describe, expect, it } from "vitest";
import {
	describePositionAge,
	driverDisplayName,
	isPositionStale,
	partitionLiveDrivers,
	positionAgeMs,
	STALE_THRESHOLD_MS,
} from "./live-map-position";
import type { LiveDriver } from "./types";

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
			observedAt: "2026-12-18T09:14:30.000Z",
			receivedAt: "2026-12-18T09:14:40.000Z",
		},
		...overrides,
	};
}

describe("live-map-position", () => {
	it("computes age from observedAt and clamps future timestamps to 0", () => {
		expect(positionAgeMs("2026-12-18T09:14:30.000Z", NOW)).toBe(30_000);
		expect(positionAgeMs("2026-12-18T09:16:00.000Z", NOW)).toBe(0);
	});

	it("marks positions strictly older than 5 minutes as stale", () => {
		const exactlyFiveMinutes = new Date(
			NOW.getTime() - STALE_THRESHOLD_MS,
		).toISOString();
		const fiveMinutesAndOneSecond = new Date(
			NOW.getTime() - STALE_THRESHOLD_MS - 1000,
		).toISOString();

		expect(isPositionStale(exactlyFiveMinutes, NOW)).toBe(false);
		expect(isPositionStale(fiveMinutesAndOneSecond, NOW)).toBe(true);
	});

	it("describes position age across justNow, seconds, minutes, and hours", () => {
		expect(describePositionAge("2026-12-18T09:14:55.000Z", NOW)).toEqual({
			kind: "justNow",
		});
		expect(describePositionAge("2026-12-18T09:14:15.000Z", NOW)).toEqual({
			kind: "seconds",
			count: 45,
		});
		expect(describePositionAge("2026-12-18T09:08:00.000Z", NOW)).toEqual({
			kind: "minutes",
			count: 7,
		});
		expect(describePositionAge("2026-12-18T07:10:00.000Z", NOW)).toEqual({
			kind: "hours",
			count: 2,
		});
	});

	it("partitions located fresh, located stale (by observedAt, not receivedAt), and unlocated drivers", () => {
		const fresh = makeDriver({ driverProfileId: "drv-fresh" });
		const staleByObserved = makeDriver({
			driverProfileId: "drv-stale",
			position: {
				lat: 30.05,
				lng: 31.24,
				accuracyM: 12,
				observedAt: "2026-12-18T09:09:00.000Z",
				receivedAt: "2026-12-18T09:14:55.000Z",
			},
		});
		const unlocated = makeDriver({
			driverProfileId: "drv-unlocated",
			position: null,
		});

		const result = partitionLiveDrivers(
			[fresh, staleByObserved, unlocated],
			NOW,
		);

		expect(result.located).toHaveLength(2);
		expect(result.unlocated).toHaveLength(1);
		expect(result.freshCount).toBe(1);
		expect(result.staleCount).toBe(1);
		expect(
			result.located.find((d) => d.driverProfileId === "drv-stale")?.isStale,
		).toBe(true);
		expect(
			result.located.find((d) => d.driverProfileId === "drv-fresh")?.isStale,
		).toBe(false);
	});

	it("formats driver display name cleanly", () => {
		expect(driverDisplayName({ firstName: "Ahmed", lastName: "Hassan" })).toBe(
			"Ahmed Hassan",
		);
		expect(driverDisplayName({ firstName: "Ahmed", lastName: "" })).toBe(
			"Ahmed",
		);
	});
});
