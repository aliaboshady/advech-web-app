export const RANGE_PRESETS = ["7d", "30d", "90d", "12m"] as const;

export type RangePreset = (typeof RANGE_PRESETS)[number];

export const DEFAULT_RANGE: RangePreset = "30d";

export type Bucket = "day" | "week" | "month";

/** What every stat endpoint takes: ISO dates (UTC) and a time bucket. */
export type DateRange = { from: string; to: string; bucket: Bucket };

const SPAN: Record<
	RangePreset,
	{ days?: number; months?: number; bucket: Bucket }
> = {
	"7d": { days: 7, bucket: "day" },
	"30d": { days: 30, bucket: "day" },
	"90d": { days: 90, bucket: "week" },
	"12m": { months: 12, bucket: "month" },
};

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** The range ends today and covers the preset's span, today included. */
export function toDateRange(preset: RangePreset, now: Date): DateRange {
	const { days, months, bucket } = SPAN[preset];
	const from = new Date(now);
	if (months) from.setUTCMonth(from.getUTCMonth() - months);
	if (days) from.setUTCDate(from.getUTCDate() - days);
	from.setUTCDate(from.getUTCDate() + 1);
	return { from: isoDate(from), to: isoDate(now), bucket };
}

/** Reads the `range` search parameter; unknown values give the default. */
export function parseRange(value: unknown): RangePreset {
	return RANGE_PRESETS.find((preset) => preset === value) ?? DEFAULT_RANGE;
}
