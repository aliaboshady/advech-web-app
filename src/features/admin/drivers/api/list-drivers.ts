import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import {
	buildDriverListQuery,
	DriverListPayload,
} from "../build-driver-list-query";
import { DriverSummary } from "../driver-summary";

/** One page of Drivers. The backend pages, searches and sorts. */
export async function listDrivers(
	payload: DriverListPayload,
): Promise<BackendResponse<DriverSummary[]>> {
	return apiClient<BackendResponse<DriverSummary[]>>(
		`admin/drivers?${buildDriverListQuery(payload).toString()}`,
		{ method: "GET" },
	);
}
