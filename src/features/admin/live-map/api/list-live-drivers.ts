import { apiClient } from "@/api/apiClient";
import type { BackendResponse } from "@/types";
import type { LiveDriver } from "../types";

/** Every Driver with an open Scan Session, and their last known position if any. */
export async function listLiveDrivers(): Promise<
	BackendResponse<LiveDriver[]>
> {
	return apiClient<BackendResponse<LiveDriver[]>>("admin/locations/live", {
		method: "GET",
	});
}
