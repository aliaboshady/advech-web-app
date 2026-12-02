import { describe, expect, it } from "vitest";
import {
	DEFAULT_RANGE,
	parseRange,
	RANGE_PRESETS,
	toDateRange,
} from "./date-range";

const NOW = new Date("2026-12-02T10:00:00.000Z");

describe("toDateRange", () => {
	it.each([
		["7d", "2026-11-26", "day"],
		["30d", "2026-11-03", "day"],
		["90d", "2026-09-04", "week"],
		["12m", "2025-12-03", "month"],
	] as const)("turns %s into from %s with a %s bucket", (preset, from, bucket) => {
		expect(toDateRange(preset, NOW)).toEqual({
			from,
			to: "2026-12-02",
			bucket,
		});
	});
});

describe("parseRange", () => {
	it("defaults to 30 days", () => {
		expect(DEFAULT_RANGE).toBe("30d");
		expect(parseRange(undefined)).toBe("30d");
	});

	it("keeps a known preset", () => {
		for (const preset of RANGE_PRESETS) {
			expect(parseRange(preset)).toBe(preset);
		}
	});

	it("falls back to the default for anything else", () => {
		expect(parseRange("1y")).toBe("30d");
		expect(parseRange(30)).toBe("30d");
	});
});
