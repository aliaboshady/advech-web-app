import { type RangePreset, toDateRange } from "@/features/dashboard/date-range";

/**
 * Admin stats the backend cannot supply yet. Each names the
 * `advech/advech-backend` issue it waits on; when that ships, replace the stat
 * with a real loader and drop its "Sample data" badge.
 */
export const ADMIN_SAMPLE_STATS = {
	campaignsLive: { backendIssue: 79 },
	campaignsWaiting: { backendIssue: 79 },
	screensOnline: { backendIssue: 80 },
	advertisersApproved: { backendIssue: 81 },
	signupsTrend: { backendIssue: 81 },
} as const;

export type SignupPoint = { bucketStart: string; value: number };

export type SampleAdminStats = {
	campaignsLive: number;
	campaignsWaiting: number;
	screensOnline: number;
	advertisersApproved: number;
	signups: SignupPoint[];
};

const BUCKETS: Record<RangePreset, { count: number; stepDays: number }> = {
	"7d": { count: 7, stepDays: 1 },
	"30d": { count: 30, stepDays: 1 },
	"90d": { count: 13, stepDays: 7 },
	"12m": { count: 12, stepDays: 30 },
};

const SIGNUPS_PER_DAY = 3;
/** Share of sign-ups that end up approved. */
const APPROVED_SHARE = 0.7;

/** Repeatable made-up numbers. Current-state counts ignore the range. Never real. */
export function sampleAdminStats(
	preset: RangePreset,
	now: Date,
): SampleAdminStats {
	const { count, stepDays } = BUCKETS[preset];
	const end = toDateRange(preset, now).to;
	const signups = Array.from({ length: count }, (_, index) => {
		const start = new Date(`${end}T00:00:00.000Z`);
		start.setUTCDate(start.getUTCDate() - (count - 1 - index) * stepDays);
		const wave = 1 + 0.3 * Math.sin(index * 1.3) + 0.01 * index;
		return {
			bucketStart: start.toISOString().slice(0, 10),
			value: Math.max(1, Math.round(SIGNUPS_PER_DAY * stepDays * wave)),
		};
	});
	const signedUp = signups.reduce((sum, point) => sum + point.value, 0);
	return {
		campaignsLive: 48,
		campaignsWaiting: 6,
		screensOnline: 212,
		advertisersApproved: Math.floor(signedUp * APPROVED_SHARE),
		signups,
	};
}
