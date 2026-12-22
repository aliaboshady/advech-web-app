import type { LiveDriver, LiveDriverPosition } from "./types";

export const LIVE_MAP_PATH = "/admin/live-map";
export const REFRESH_INTERVAL_MS = 30_000;
export const STALE_THRESHOLD_MS = 5 * 60 * 1000;

export type PositionAge =
	| { readonly kind: "justNow" }
	| { readonly kind: "seconds"; readonly count: number }
	| { readonly kind: "minutes"; readonly count: number }
	| { readonly kind: "hours"; readonly count: number };

export type LocatedLiveDriver = Omit<LiveDriver, "position"> & {
	readonly position: LiveDriverPosition;
	readonly ageMs: number;
	readonly isStale: boolean;
};

export type PartitionedLiveDrivers = {
	readonly located: readonly LocatedLiveDriver[];
	readonly unlocated: readonly LiveDriver[];
	readonly freshCount: number;
	readonly staleCount: number;
};

/**
 * Elapsed milliseconds since `observedAt`.
 * Always aged from `observedAt`, never `receivedAt`.
 */
export function positionAgeMs(observedAt: string, now: Date): number {
	const observedTime = new Date(observedAt).getTime();
	if (Number.isNaN(observedTime)) {
		return 0;
	}
	return Math.max(0, now.getTime() - observedTime);
}

/** A position strictly older than 5 minutes (from `observedAt`) is stale. */
export function isPositionStale(observedAt: string, now: Date): boolean {
	return positionAgeMs(observedAt, now) > STALE_THRESHOLD_MS;
}

/** Structured relative age for i18n formatting. */
export function describePositionAge(
	observedAt: string,
	now: Date,
): PositionAge {
	const elapsedSeconds = Math.floor(positionAgeMs(observedAt, now) / 1000);
	if (elapsedSeconds < 10) {
		return { kind: "justNow" };
	}
	if (elapsedSeconds < 60) {
		return { kind: "seconds", count: elapsedSeconds };
	}
	const elapsedMinutes = Math.floor(elapsedSeconds / 60);
	if (elapsedMinutes < 60) {
		return { kind: "minutes", count: elapsedMinutes };
	}
	return { kind: "hours", count: Math.floor(elapsedMinutes / 60) };
}

export function driverDisplayName(
	driver: Pick<LiveDriver, "firstName" | "lastName">,
): string {
	return [driver.firstName, driver.lastName].filter(Boolean).join(" ").trim();
}

export function partitionLiveDrivers(
	drivers: readonly LiveDriver[],
	now: Date,
): PartitionedLiveDrivers {
	const located: LocatedLiveDriver[] = [];
	const unlocated: LiveDriver[] = [];
	let staleCount = 0;

	for (const driver of drivers) {
		if (driver.position === null) {
			unlocated.push(driver);
			continue;
		}
		const ageMs = positionAgeMs(driver.position.observedAt, now);
		const isStale = ageMs > STALE_THRESHOLD_MS;
		if (isStale) {
			staleCount += 1;
		}
		located.push({
			...driver,
			position: driver.position,
			ageMs,
			isStale,
		});
	}

	return {
		located,
		unlocated,
		freshCount: located.length - staleCount,
		staleCount,
	};
}
