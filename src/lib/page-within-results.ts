import { PaginationMeta } from "@/types";

/**
 * The page to show once a list has reloaded. Rows that leave the list (a
 * delete, or a move into a filtered-out status) can leave the current page
 * past the end; step back to the last page that has rows.
 *
 * Works whether the backend echoes a page past the end (today's backend does)
 * or clamps it to its last page, and ignores results fetched for some other
 * page while the shown page's own results are still on their way.
 */
export function pageWithinResults(
	page: number,
	meta: PaginationMeta | undefined,
): number {
	if (!meta) {
		return page;
	}
	const lastPage = Math.max(1, meta.totalPages);
	if (page <= lastPage) {
		return page;
	}
	const answersThisPage = meta.page === page || meta.page === lastPage;
	return answersThisPage ? lastPage : page;
}
