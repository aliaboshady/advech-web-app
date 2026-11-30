import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { Zone } from "../types";

/**
 * The Advertiser's whole Zone library, ordered by name. Not paginated. A
 * `search` keeps only Zones whose name contains it, ignoring case.
 */
export const listZones = async (
	search?: string,
): Promise<BackendResponse<Zone[]>> => {
	const query = search?.trim()
		? `?${new URLSearchParams({ search: search.trim() })}`
		: "";
	const response = await apiClient<BackendResponse<Zone[]>>(`zones${query}`, {
		method: "GET",
	});
	return response;
};
