import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";

/**
 * Deletes a Zone from the Advertiser's library. Refused with `ZONE_IN_USE`
 * while a Campaign that is not archived still targets it.
 */
export const deleteZone = async (
	zoneId: string,
): Promise<BackendResponse<never>> =>
	apiClient<BackendResponse<never>>(`zones/${zoneId}`, {
		method: "DELETE",
	});
