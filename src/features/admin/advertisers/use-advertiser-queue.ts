import { useGetPaginated } from "@/hooks/useGetPaginated";
import { useListSearch } from "@/hooks/useListSearch";
import { ErrorResponse } from "@/types";
import {
	AdvertiserQueueStatusFilter,
	AdvertiserSummary,
	DEFAULT_ADVERTISER_QUEUE_STATUS,
} from "./advertiser-summary";
import { listAdvertisers } from "./api/list-advertisers";
import {
	AdvertiserListPayload,
	DEFAULT_ADVERTISER_QUEUE_SORT,
} from "./build-advertiser-list-query";
import { parseAdvertiserQueueSearch } from "./list-search";

/** Advertiser review queue, paged, searched and sorted by the backend. */
export function useAdvertiserQueue() {
	const url = useListSearch("/admin/advertisers", parseAdvertiserQueueSearch);
	const status = url.search.status ?? DEFAULT_ADVERTISER_QUEUE_STATUS;
	const list = useGetPaginated<AdvertiserListPayload, AdvertiserSummary[]>({
		request: listAdvertisers,
		list: url,
		requestExtraPayload: () => ({ status }),
		initialSort: DEFAULT_ADVERTISER_QUEUE_SORT,
	});
	const setStatus = (nextStatus: AdvertiserQueueStatusFilter): void => {
		// A filter change can leave the current page past the end of the results.
		url.write({ status: nextStatus, page: undefined });
	};
	return { ...list, status, setStatus };
}

export type AdvertiserQueueError = Error | ErrorResponse | undefined;
