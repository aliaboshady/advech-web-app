import { useState } from "react";
import { useGetPaginated } from "@/hooks/useGetPaginated";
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

/** Driver review queue, paged, searched and sorted by the backend. */
export function useDriverQueue() {
	const [status, setStatusValue] = useState<DriverQueueStatusFilter>(
		DEFAULT_DRIVER_QUEUE_STATUS,
	);
	const list = useGetPaginated<DriverListPayload, DriverSummary[]>({
		request: listDrivers,
		dependencies: [status],
		requestExtraPayload: () => ({ status }),
		initialSort: DEFAULT_DRIVER_QUEUE_SORT,
	});
	const setStatus = (nextStatus: DriverQueueStatusFilter): void => {
		// A filter change can leave the current page past the end of the results.
		list.setPage(1);
		setStatusValue(nextStatus);
	};
	return { ...list, status, setStatus };
}
