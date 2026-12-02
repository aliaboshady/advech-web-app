import { describe, expect, it } from "vitest";
import { RANGE_PRESETS } from "./date-range";
import { SAMPLE_STATS, sampleImpressions } from "./sample-stats";

const NOW = new Date("2026-12-02T10:00:00.000Z");

describe("SAMPLE_STATS", () => {
	it("names the backend issue every sample stat waits on", () => {
		for (const stat of Object.values(SAMPLE_STATS)) {
			expect(Number.isInteger(stat.backendIssue)).toBe(true);
			expect(stat.backendIssue).toBeGreaterThan(0);
		}
	});

	it("points at the issues the spec filed", () => {
		expect(SAMPLE_STATS.totalImpressions.backendIssue).toBe(77);
		expect(SAMPLE_STATS.impressionsTrend.backendIssue).toBe(77);
		expect(SAMPLE_STATS.impressionsByZone.backendIssue).toBe(78);
	});
});

describe("sampleImpressions", () => {
	it("has one point per bucket of the range", () => {
		const counts = RANGE_PRESETS.map(
			(preset) => sampleImpressions(preset, NOW).series.length,
		);
		expect(counts).toEqual([7, 30, 13, 12]);
	});

	it("grows with the length of the range", () => {
		const totals = RANGE_PRESETS.map(
			(preset) => sampleImpressions(preset, NOW).total,
		);
		expect(totals).toEqual([...totals].sort((a, b) => a - b));
		expect(new Set(totals).size).toBe(4);
	});

	it("totals the series, and splits the total across Zones", () => {
		const sample = sampleImpressions("30d", NOW);
		const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
		expect(sample.total).toBe(sum(sample.series.map((p) => p.impressions)));
		expect(sum(sample.byZone.map((z) => z.impressions))).toBeLessThanOrEqual(
			sample.total,
		);
	});

	it("ends the series in the current bucket", () => {
		const series = sampleImpressions("7d", NOW).series;
		expect(series.at(-1)?.bucketStart).toBe("2026-12-02");
	});
});
