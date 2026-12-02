import { describe, expect, it } from "vitest";
import { RANGE_PRESETS } from "@/features/dashboard/date-range";
import { ADMIN_SAMPLE_STATS, sampleAdminStats } from "./admin-sample-stats";

const NOW = new Date("2026-12-02T10:00:00.000Z");

describe("ADMIN_SAMPLE_STATS", () => {
	it("names the backend issue every sample stat waits on", () => {
		for (const stat of Object.values(ADMIN_SAMPLE_STATS)) {
			expect(Number.isInteger(stat.backendIssue)).toBe(true);
			expect(stat.backendIssue).toBeGreaterThan(0);
		}
	});

	it("points at the issues the spec filed", () => {
		expect(ADMIN_SAMPLE_STATS.campaignsLive.backendIssue).toBe(79);
		expect(ADMIN_SAMPLE_STATS.campaignsWaiting.backendIssue).toBe(79);
		expect(ADMIN_SAMPLE_STATS.screensOnline.backendIssue).toBe(80);
		expect(ADMIN_SAMPLE_STATS.advertisersApproved.backendIssue).toBe(81);
		expect(ADMIN_SAMPLE_STATS.signupsTrend.backendIssue).toBe(81);
	});
});

describe("sampleAdminStats", () => {
	it("has one sign-up point per bucket of the range", () => {
		expect(
			RANGE_PRESETS.map(
				(preset) => sampleAdminStats(preset, NOW).signups.length,
			),
		).toEqual([7, 30, 13, 12]);
	});

	it("approves as many Advertisers as the sign-ups allow, growing with the range", () => {
		const approved = RANGE_PRESETS.map(
			(preset) => sampleAdminStats(preset, NOW).advertisersApproved,
		);
		expect(approved).toEqual([...approved].sort((a, b) => a - b));
		const month = sampleAdminStats("30d", NOW);
		const signedUp = month.signups.reduce((sum, point) => sum + point.value, 0);
		expect(month.advertisersApproved).toBeLessThanOrEqual(signedUp);
	});

	it("ends the series in the current bucket", () => {
		expect(sampleAdminStats("7d", NOW).signups.at(-1)?.bucketStart).toBe(
			"2026-12-02",
		);
	});
});
