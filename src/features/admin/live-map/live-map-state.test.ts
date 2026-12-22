import { describe, expect, it } from "vitest";
import {
	failLiveMapFetch,
	initialLiveMapState,
	startLiveMapFetch,
	succeedLiveMapFetch,
} from "./live-map-state";

const NOW = new Date("2026-12-18T09:15:00.000Z");

describe("live-map-state", () => {
	it("starts in loading state", () => {
		expect(initialLiveMapState().status).toBe("loading");
	});

	it("transitions from loading to error on initial failure", () => {
		const next = failLiveMapFetch(initialLiveMapState(), "network");
		expect(next.status).toBe("error");
		expect(next.error).toBe("network");
	});

	it("transitions to ready on success and preserves drivers during background refresh", () => {
		const ready = succeedLiveMapFetch([], NOW);
		expect(ready.status).toBe("ready");
		expect(ready.lastUpdatedAt).toBe(NOW);

		const refreshing = startLiveMapFetch(ready);
		expect(refreshing.status).toBe("ready");
		expect(refreshing.isRefreshing).toBe(true);

		const failedRefresh = failLiveMapFetch(refreshing, "network");
		expect(failedRefresh.status).toBe("ready");
		expect(failedRefresh.isRefreshing).toBe(false);
		expect(failedRefresh.refreshError).toBe("network");
	});
});
