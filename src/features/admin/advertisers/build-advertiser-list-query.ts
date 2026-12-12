import { PaginatedPayload, SortType } from "@/types";
import {
	ADVERTISER_QUEUE_ALL,
	AdvertiserQueueStatusFilter,
} from "./advertiser-summary";

/** Newest first, matching the queue the Admin already opens. */
export const DEFAULT_ADVERTISER_QUEUE_SORT = {
	sortBy: "createdAt",
	sortType: "desc",
} as const satisfies { sortBy: string; sortType: SortType };

/** The backend refuses a search shorter than this. */
const MIN_SEARCH_LENGTH = 2;

export type AdvertiserListPayload = PaginatedPayload & {
	readonly status: AdvertiserQueueStatusFilter;
};

/**
 * The `admin/advertisers` query string for one page of the queue.
 * A search under two characters and the "all" status are left out.
 */
export function buildAdvertiserListQuery(
	payload: AdvertiserListPayload,
): URLSearchParams {
	const params = new URLSearchParams();
	params.set("page", String(payload.page));
	params.set("limit", String(payload.limit));
	params.set("sortBy", payload.orderBy ?? DEFAULT_ADVERTISER_QUEUE_SORT.sortBy);
	params.set(
		"sortOrder",
		(payload.orderType ?? DEFAULT_ADVERTISER_QUEUE_SORT.sortType).toUpperCase(),
	);
	const search = payload.search?.trim() ?? "";
	if (search.length >= MIN_SEARCH_LENGTH) {
		params.set("search", search);
	}
	if (payload.status !== ADVERTISER_QUEUE_ALL) {
		params.set("status", payload.status);
	}
	return params;
}
