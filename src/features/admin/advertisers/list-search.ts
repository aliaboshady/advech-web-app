import { type PagedSearch, parsePagedSearch } from "@/lib/list-search";
import {
	ADVERTISER_QUEUE_ALL,
	ADVERTISER_STATUSES,
	type AdvertiserQueueStatusFilter,
	DEFAULT_ADVERTISER_QUEUE_STATUS,
} from "./advertiser-summary";
import { DEFAULT_ADVERTISER_QUEUE_SORT } from "./build-advertiser-list-query";

const SORT_KEYS = ["createdAt", "companyName", "status"];

export type AdvertiserQueueSearch = PagedSearch & {
	status?: AdvertiserQueueStatusFilter;
};

export function parseAdvertiserQueueSearch(
	search: Record<string, unknown>,
): AdvertiserQueueSearch {
	const parsed: AdvertiserQueueSearch = parsePagedSearch(search, {
		sortKeys: SORT_KEYS,
		defaultSort: DEFAULT_ADVERTISER_QUEUE_SORT,
	});
	const statuses: readonly AdvertiserQueueStatusFilter[] = [
		ADVERTISER_QUEUE_ALL,
		...ADVERTISER_STATUSES,
	];
	const status = statuses.find((value) => value === search.status);
	if (status && status !== DEFAULT_ADVERTISER_QUEUE_STATUS) {
		parsed.status = status;
	}
	return parsed;
}
