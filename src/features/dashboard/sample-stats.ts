import { type RangePreset, toDateRange } from "./date-range";

/**
 * Stats the backend cannot supply yet. Each names the `advech/advech-backend`
 * issue it waits on; when that ships, replace the stat with a real loader and
 * drop its "Sample data" badge.
 */
export const SAMPLE_STATS = {
	totalImpressions: { backendIssue: 77 },
	impressionsTrend: { backendIssue: 77 },
	impressionsByZone: { backendIssue: 78 },
} as const;

export type ImpressionsPoint = { bucketStart: string; impressions: number };

export type SampleImpressions = {
	total: number;
	series: ImpressionsPoint[];
	byZone: { name: string; impressions: number }[];
};

const BUCKETS: Record<RangePreset, { count: number; stepDays: number }> = {
	"7d": { count: 7, stepDays: 1 },
	"30d": { count: 30, stepDays: 1 },
	"90d": { count: 13, stepDays: 7 },
	"12m": { count: 12, stepDays: 30 },
};

const PER_DAY = 41_000;

const ZONE_SHARES = [
	{ name: "Zamalek", share: 0.34 },
	{ name: "Nasr City", share: 0.27 },
	{ name: "Maadi Corniche", share: 0.18 },
	{ name: "New Cairo", share: 0.13 },
	{ name: "Heliopolis", share: 0.08 },
];

/** Repeatable made-up Impressions that scale with the range. Never real. */
export function sampleImpressions(
	preset: RangePreset,
	now: Date,
): SampleImpressions {
	const { count, stepDays } = BUCKETS[preset];
	const end = toDateRange(preset, now).to;
	const series = Array.from({ length: count }, (_, index) => {
		const start = new Date(`${end}T00:00:00.000Z`);
		start.setUTCDate(start.getUTCDate() - (count - 1 - index) * stepDays);
		const wave = 1 + 0.25 * Math.sin(index * 0.9) + 0.01 * index;
		return {
			bucketStart: start.toISOString().slice(0, 10),
			impressions: Math.round(PER_DAY * stepDays * wave),
		};
	});
	const total = series.reduce((sum, point) => sum + point.impressions, 0);
	return {
		total,
		series,
		byZone: ZONE_SHARES.map((zone) => ({
			name: zone.name,
			impressions: Math.round(total * zone.share),
		})),
	};
}
