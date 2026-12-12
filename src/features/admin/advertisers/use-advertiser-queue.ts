import { useState } from "react";
import { useGetPaginated } from "@/hooks/useGetPaginated";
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

/** Advertiser review queue, paged, searched and sorted by the backend. */
export function useAdvertiserQueue() {
	const [status, setStatusValue] = useState<AdvertiserQueueStatusFilter>(
		DEFAULT_ADVERTISER_QUEUE_STATUS,
	);
	const list = useGetPaginated<AdvertiserListPayload, AdvertiserSummary[]>({
		request: listAdvertisers,
		dependencies: [status],
		requestExtraPayload: () => ({ status }),
		initialSort: DEFAULT_ADVERTISER_QUEUE_SORT,
	});
	const setStatus = (nextStatus: AdvertiserQueueStatusFilter): void => {
		// A filter change can leave the current page past the end of the results.
		list.setPage(1);
		setStatusValue(nextStatus);
	};
	return { ...list, status, setStatus };
}

export type AdvertiserQueueError = Error | ErrorResponse | undefined;
