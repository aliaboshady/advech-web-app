import type { DriverSummary } from "@/features/admin/drivers/driver-summary";
import type { DriverScanSession, RoutePoint } from "./types";

export const PAST_ROUTES_PATH = "/admin/past-routes";
export const CAIRO_TIME_ZONE = "Africa/Cairo";

export type DrawableSegment = {
	readonly key: string;
	readonly sessionId: string;
	readonly sessionIndex: number;
	readonly segmentIndex: number;
	readonly points: readonly RoutePoint[];
};

/** Current calendar date in Africa/Cairo as YYYY-MM-DD. */
export function todayInCairo(now: Date = new Date()): string {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: CAIRO_TIME_ZONE,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format(now);
}

/** Format an ISO timestamp as a wall-clock time in Africa/Cairo. */
export function formatCairoTime(iso: string, locale: string): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) {
		return iso;
	}
	return new Intl.DateTimeFormat(locale, {
		timeZone: CAIRO_TIME_ZONE,
		hour: "2-digit",
		minute: "2-digit",
	}).format(date);
}

export type EndReasonLabelKey =
	| "admin.pastRoutes.endReason.driver"
	| "admin.pastRoutes.endReason.noMovement"
	| "admin.pastRoutes.endReason.abandoned"
	| "admin.pastRoutes.endReason.suspended"
	| "admin.pastRoutes.endReason.open"
	| "admin.pastRoutes.endReason.unknown";

/** Map a session's endReason (or open state) to its i18n key. */
export function sessionEndReasonKey(
	session: Pick<DriverScanSession, "endedAt" | "endReason">,
): EndReasonLabelKey {
	if (session.endedAt === null && session.endReason === null) {
		return "admin.pastRoutes.endReason.open";
	}
	switch (session.endReason) {
		case "DRIVER":
			return "admin.pastRoutes.endReason.driver";
		case "NO_MOVEMENT":
			return "admin.pastRoutes.endReason.noMovement";
		case "ABANDONED":
			return "admin.pastRoutes.endReason.abandoned";
		case "SUSPENDED":
			return "admin.pastRoutes.endReason.suspended";
		default:
			return "admin.pastRoutes.endReason.unknown";
	}
}

/**
 * Flatten non-empty route segments across sessions without ever joining
 * separate segments together, so gaps remain visible on the map.
 */
export function extractDrawableSegments(
	sessions: readonly DriverScanSession[],
	selectedSessionId: string | null,
): readonly DrawableSegment[] {
	const result: DrawableSegment[] = [];
	for (
		let sessionIndex = 0;
		sessionIndex < sessions.length;
		sessionIndex += 1
	) {
		const session = sessions[sessionIndex];
		if (selectedSessionId !== null && session.id !== selectedSessionId) {
			continue;
		}
		for (
			let segmentIndex = 0;
			segmentIndex < session.route.segments.length;
			segmentIndex += 1
		) {
			const segment = session.route.segments[segmentIndex];
			if (segment.points.length === 0) {
				continue;
			}
			result.push({
				key: `${session.id}-${segmentIndex}`,
				sessionId: session.id,
				sessionIndex,
				segmentIndex,
				points: segment.points,
			});
		}
	}
	return result;
}

/** Readable label for a Driver in the picker. */
export function driverOptionLabel(
	driver: Pick<DriverSummary, "id" | "firstName" | "lastName" | "phone">,
): string {
	const name = [driver.firstName, driver.lastName]
		.map((part) => part?.trim())
		.filter((part): part is string => Boolean(part))
		.join(" ");
	if (name && driver.phone) {
		return `${name} (${driver.phone})`;
	}
	return name || driver.phone || driver.id;
}
