import { type PagedSearch, parsePagedSearch } from "@/lib/list-search";
import { DEFAULT_DRIVER_QUEUE_SORT } from "./build-driver-list-query";
import {
	DEFAULT_DRIVER_QUEUE_STATUS,
	DRIVER_QUEUE_ALL,
	DRIVER_STATUSES,
	type DriverQueueStatusFilter,
} from "./driver-summary";

const SORT_KEYS = ["updatedAt"];

export type DriverQueueSearch = PagedSearch & {
	status?: DriverQueueStatusFilter;
};

export function parseDriverQueueSearch(
	search: Record<string, unknown>,
): DriverQueueSearch {
	const parsed: DriverQueueSearch = parsePagedSearch(search, {
		sortKeys: SORT_KEYS,
		defaultSort: DEFAULT_DRIVER_QUEUE_SORT,
	});
	const statuses: readonly DriverQueueStatusFilter[] = [
		DRIVER_QUEUE_ALL,
		...DRIVER_STATUSES,
	];
	const status = statuses.find((value) => value === search.status);
	if (status && status !== DEFAULT_DRIVER_QUEUE_STATUS) {
		parsed.status = status;
	}
	return parsed;
}
