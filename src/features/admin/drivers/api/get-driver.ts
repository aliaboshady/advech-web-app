import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { DriverDetail } from "../driver-detail";

/** Loads one Driver so an Admin can judge them. */
export async function getDriver(
	driverId: string,
): Promise<BackendResponse<DriverDetail>> {
	return apiClient<BackendResponse<DriverDetail>>(
		`admin/drivers/${encodeURIComponent(driverId)}`,
		{ method: "GET" },
	);
}
