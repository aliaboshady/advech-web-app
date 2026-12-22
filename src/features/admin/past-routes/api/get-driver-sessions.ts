import { apiClient } from "@/api/apiClient";
import type { BackendResponse } from "@/types";
import type { DriverDaySessions } from "../types";

/** Fetch a Driver's Scan Sessions and segmented routes for a Cairo calendar day. */
export async function getDriverSessions(
	driverProfileId: string,
	date: string,
): Promise<BackendResponse<DriverDaySessions>> {
	const params = new URLSearchParams({ date });
	return apiClient<BackendResponse<DriverDaySessions>>(
		`admin/locations/drivers/${encodeURIComponent(driverProfileId)}/sessions?${params.toString()}`,
		{ method: "GET" },
	);
}
