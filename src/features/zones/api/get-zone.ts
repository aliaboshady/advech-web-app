import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { Zone } from "../types";

/** One Zone with its geometry; `ZONE_NOT_FOUND` when it is gone or not yours. */
export const getZone = async (zoneId: string): Promise<BackendResponse<Zone>> =>
	apiClient<BackendResponse<Zone>>(`zones/${zoneId}`, {
		method: "GET",
	});
