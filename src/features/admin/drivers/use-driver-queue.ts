import { useGetPaginated } from "@/hooks/useGetPaginated";
import { useListSearch } from "@/hooks/useListSearch";
import { listDrivers } from "./api/list-drivers";
import {
	DEFAULT_DRIVER_QUEUE_SORT,
	DriverListPayload,
} from "./build-driver-list-query";
import {
	DEFAULT_DRIVER_QUEUE_STATUS,
	DriverQueueStatusFilter,
	DriverSummary,
} from "./driver-summary";
import { parseDriverQueueSearch } from "./list-search";

/** Driver review queue, paged, searched and sorted by the backend. */
export function useDriverQueue() {
	const url = useListSearch("/admin/drivers", parseDriverQueueSearch);
	const status = url.search.status ?? DEFAULT_DRIVER_QUEUE_STATUS;
	const list = useGetPaginated<DriverListPayload, DriverSummary[]>({
		request: listDrivers,
		list: url,
		requestExtraPayload: () => ({ status }),
		initialSort: DEFAULT_DRIVER_QUEUE_SORT,
	});
	const setStatus = (nextStatus: DriverQueueStatusFilter): void => {
		// A filter change can leave the current page past the end of the results.
		url.write({ status: nextStatus, page: undefined });
	};
	return { ...list, status, setStatus };
}
