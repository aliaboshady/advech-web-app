import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { UpdateZonePayload, Zone } from "../types";

/** Changes a Zone for every Campaign that targets it. */
export const updateZone = async ({
	id,
	...changes
}: UpdateZonePayload & { id: string }): Promise<BackendResponse<Zone>> =>
	apiClient<BackendResponse<Zone>>(`zones/${id}`, {
		method: "PATCH",
		body: JSON.stringify(changes),
	});
