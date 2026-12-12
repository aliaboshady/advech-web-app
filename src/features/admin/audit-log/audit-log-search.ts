import { AUDIT_CATEGORIES, type AuditCategory } from "./types";

/** The Audit log's list path, as the sidebar and the list memory name it. */
export const AUDIT_LOG_PATH = "/admin/audit-log";

export const AUDIT_RANGES = ["24h", "7d", "30d", "any", "custom"] as const;

export type AuditRange = (typeof AUDIT_RANGES)[number];

export const DEFAULT_AUDIT_RANGE: AuditRange = "24h";

/** The page size the list asks for. */
export const AUDIT_PAGE_SIZE = 20;

/**
 * What the Audit log keeps in its URL. A key left out means the default:
 * every category, the last 24 hours. `start` and `end` (`YYYY-MM-DD`, local
 * days) come only with a custom range.
 */
export type AuditLogSearch = {
	category?: AuditCategory;
	range?: AuditRange;
	start?: string;
	end?: string;
};

/** What the list and the export both send. */
export type AuditQuery = {
	readonly category?: AuditCategory;
	readonly from?: string;
	readonly to: string;
};

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** A local day from `YYYY-MM-DD`, or null when it is not a real date. */
export function parseLocalDay(value: unknown): Date | null {
	if (typeof value !== "string") {
		return null;
	}
	const match = DAY.exec(value);
	if (!match) {
		return null;
	}
	const [year, month, day] = match.slice(1).map(Number);
	const date = new Date(year, month - 1, day);
	const isReal =
		date.getFullYear() === year &&
		date.getMonth() === month - 1 &&
		date.getDate() === day;
	return isReal ? date : null;
}

/** A local day as `YYYY-MM-DD`. */
export function formatLocalDay(date: Date): string {
	const pad = (value: number) => String(value).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Midnight at the start of `date`'s local day. */
export function startOfDay(date: Date): Date {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function endOfDay(date: Date): Date {
	return new Date(
		date.getFullYear(),
		date.getMonth(),
		date.getDate(),
		23,
		59,
		59,
		999,
	);
}

export type CustomRangeIssue = "incomplete" | "end-before-start";

/** Why a custom range cannot be applied yet, or null when it can. */
export function customRangeIssue(
	start: Date | undefined,
	end: Date | undefined,
): CustomRangeIssue | null {
	if (start === undefined || end === undefined) {
		return "incomplete";
	}
	return startOfDay(end) < startOfDay(start) ? "end-before-start" : null;
}

/** Reads the filters from a URL, keeping only valid, non-default values. */
export function parseAuditLogSearch(
	search: Record<string, unknown>,
): AuditLogSearch {
	const parsed: AuditLogSearch = {};
	const category = AUDIT_CATEGORIES.find((value) => value === search.category);
	if (category) {
		parsed.category = category;
	}
	const range = AUDIT_RANGES.find((value) => value === search.range);
	if (range === "custom") {
		const start = parseLocalDay(search.start);
		const end = parseLocalDay(search.end);
		if (start && end && customRangeIssue(start, end) === null) {
			parsed.range = range;
			parsed.start = formatLocalDay(start);
			parsed.end = formatLocalDay(end);
		}
	} else if (range && range !== DEFAULT_AUDIT_RANGE) {
		parsed.range = range;
	}
	return parsed;
}

const HOUR_MS = 60 * 60 * 1000;

function daysBefore(now: Date, days: number): Date {
	const from = new Date(now);
	from.setDate(from.getDate() - days);
	return from;
}

/**
 * The instants to ask for. `now` is when the list first loads: the end is fixed
 * there, so events recorded afterwards cannot shift the pages being loaded.
 */
export function buildAuditQuery(search: AuditLogSearch, now: Date): AuditQuery {
	const range = search.range ?? DEFAULT_AUDIT_RANGE;
	let from: Date | undefined;
	let to = now;
	if (range === "24h") {
		from = new Date(now.getTime() - 24 * HOUR_MS);
	} else if (range === "7d") {
		from = daysBefore(now, 7);
	} else if (range === "30d") {
		from = daysBefore(now, 30);
	} else if (range === "custom") {
		const start = parseLocalDay(search.start);
		const end = parseLocalDay(search.end);
		if (start && end) {
			from = startOfDay(start);
			const lastInstant = endOfDay(end);
			to = lastInstant < now ? lastInstant : now;
		}
	}
	return {
		...(search.category ? { category: search.category } : {}),
		...(from ? { from: from.toISOString() } : {}),
		to: to.toISOString(),
	};
}

/** The export's query string: the list's filters, with no paging. */
export function auditExportParams(query: AuditQuery): URLSearchParams {
	const params = new URLSearchParams();
	if (query.category) {
		params.set("category", query.category);
	}
	if (query.from) {
		params.set("from", query.from);
	}
	params.set("to", query.to);
	return params;
}

/** One page of the list, newest first. */
export function auditListParams(
	query: AuditQuery,
	page: number,
): URLSearchParams {
	const params = new URLSearchParams({
		page: String(page),
		limit: String(AUDIT_PAGE_SIZE),
		sortOrder: "DESC",
	});
	for (const [key, value] of auditExportParams(query)) {
		params.set(key, value);
	}
	return params;
}
