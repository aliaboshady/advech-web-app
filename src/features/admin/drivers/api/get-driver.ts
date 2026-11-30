import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { DriverDetail } from "../driver-detail";

/**
 * Loads one Driver so an Admin can judge them.
 * Sensitive: the response carries ID images, bank details and signed file links.
 */
export async function getDriver(
	driverId: string,
): Promise<BackendResponse<DriverDetail>> {
	return apiClient<BackendResponse<DriverDetail>>(
		`admin/drivers/${encodeURIComponent(driverId)}`,
		{ method: "GET", skipDevLog: true },
	);
}
