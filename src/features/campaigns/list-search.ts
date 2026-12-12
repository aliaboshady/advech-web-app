import { format, isValid, parseISO } from "date-fns";
import { type PagedSearch, parsePagedSearch } from "@/lib/list-search";
import { CAMPAIGN_STATUSES, type CampaignStatus } from "./types";

export const DEFAULT_CAMPAIGN_LIST_SORT = {
	sortBy: "createdAt",
	sortType: "desc",
} as const;

const SORT_KEYS = ["createdAt", "name", "startDate"];

export type CampaignListSearch = PagedSearch & {
	status?: CampaignStatus[];
	/** Flight filter, as calendar days (`yyyy-MM-dd`). */
	from?: string;
	to?: string;
};

export const toCalendarDay = (date: Date) => format(date, "yyyy-MM-dd");

function parseDay(value: unknown): string | undefined {
	if (typeof value !== "string") {
		return undefined;
	}
	const date = parseISO(value);
	return isValid(date) && toCalendarDay(date) === value ? value : undefined;
}

export function parseCampaignListSearch(
	search: Record<string, unknown>,
): CampaignListSearch {
	const parsed: CampaignListSearch = parsePagedSearch(search, {
		sortKeys: SORT_KEYS,
		defaultSort: DEFAULT_CAMPAIGN_LIST_SORT,
	});
	const picked = [search.status].flat();
	const status = [...new Set(picked)].filter((value): value is CampaignStatus =>
		CAMPAIGN_STATUSES.includes(value as CampaignStatus),
	);
	if (status.length > 0) {
		parsed.status = status;
	}
	const from = parseDay(search.from);
	const to = parseDay(search.to);
	if (from) {
		parsed.from = from;
	}
	if (from && to && to >= from) {
		parsed.to = to;
	}
	return parsed;
}

/**
 * Whether a date pick is the end click of a range. The calendar's first click
 * picks that one day, and the second stretches it; the two are one choice.
 */
export function completesDateRange(
	current: { from?: string; to?: string },
	next: { from?: string; to?: string },
): boolean {
	const startDay = current.from;
	return Boolean(
		startDay &&
			current.to === startDay &&
			next.from !== next.to &&
			(next.from === startDay || next.to === startDay),
	);
}
