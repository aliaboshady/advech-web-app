import type { SortType } from "@/types";

/** The page sizes the tables offer. */
const PAGE_SIZES: readonly number[] = [10, 20, 50, 100];

export const DEFAULT_PAGE_SIZE = 10;

export type ListSort = {
	readonly sortBy: string;
	readonly sortType: SortType;
};

/** What a paged list keeps in its URL. A key left out means the default. */
export type PagedSearch = {
	page?: number;
	limit?: number;
	q?: string;
	sort?: string;
	order?: SortType;
};

/** The typed search text in a URL. The router reads `?q=2026` as a number. */
export function parseSearchText(value: unknown): string | undefined {
	if (typeof value !== "string" && typeof value !== "number") {
		return undefined;
	}
	const text = String(value);
	return text.trim() ? text : undefined;
}

/** Reads paging, search and sort from a URL, keeping only non-default values. */
export function parsePagedSearch(
	search: Record<string, unknown>,
	{
		sortKeys,
		defaultSort,
	}: { sortKeys: readonly string[]; defaultSort: ListSort },
): PagedSearch {
	const parsed: PagedSearch = {};
	const page = Number(search.page);
	if (Number.isSafeInteger(page) && page > 1) {
		parsed.page = page;
	}
	const limit = Number(search.limit);
	if (PAGE_SIZES.includes(limit) && limit !== DEFAULT_PAGE_SIZE) {
		parsed.limit = limit;
	}
	const q = parseSearchText(search.q);
	if (q !== undefined) {
		parsed.q = q;
	}
	const { sort, order } = search;
	if (
		typeof sort === "string" &&
		sort !== defaultSort.sortBy &&
		sortKeys.includes(sort)
	) {
		parsed.sort = sort;
	}
	if ((order === "asc" || order === "desc") && order !== defaultSort.sortType) {
		parsed.order = order;
	}
	return parsed;
}
