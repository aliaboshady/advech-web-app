import { PaginatedPayload, SortType } from "@/types";
import { DRIVER_QUEUE_ALL, DriverQueueStatusFilter } from "./driver-summary";

/** Last update stands in for "waiting longest", so the oldest comes first. */
export const DEFAULT_DRIVER_QUEUE_SORT = {
	sortBy: "updatedAt",
	sortType: "asc",
} as const satisfies { sortBy: string; sortType: SortType };

/** The backend refuses a search shorter than this. */
const MIN_SEARCH_LENGTH = 2;

export type DriverListPayload = PaginatedPayload & {
	readonly status: DriverQueueStatusFilter;
};

/**
 * The `admin/drivers` query string for one page of the queue.
 * A search under two characters and the "all" status are left out.
 */
export function buildDriverListQuery(
	payload: DriverListPayload,
): URLSearchParams {
	const params = new URLSearchParams();
	params.set("page", String(payload.page));
	params.set("limit", String(payload.limit));
	params.set("sortBy", payload.orderBy ?? DEFAULT_DRIVER_QUEUE_SORT.sortBy);
	params.set(
		"sortOrder",
		(payload.orderType ?? DEFAULT_DRIVER_QUEUE_SORT.sortType).toUpperCase(),
	);
	const search = payload.search?.trim() ?? "";
	if (search.length >= MIN_SEARCH_LENGTH) {
		params.set("search", search);
	}
	if (payload.status !== DRIVER_QUEUE_ALL) {
		params.set("status", payload.status);
	}
	return params;
}
