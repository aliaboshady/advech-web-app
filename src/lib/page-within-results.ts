import { PaginationMeta } from "@/types";

/**
 * The page to show once a list has reloaded. Rows that leave the list (a
 * delete, or a move into a filtered-out status) can leave the current page
 * past the end; step back to the last page that has rows.
 */
export function pageWithinResults(
	page: number,
	meta: PaginationMeta | undefined,
): number {
	// Only act on results fetched for the page being shown.
	if (!meta || meta.page !== page) {
		return page;
	}
	const lastPage = Math.max(1, meta.totalPages);
	return Math.min(page, lastPage);
}
