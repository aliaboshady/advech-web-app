import { apiClient } from "@/api/apiClient";
import { BackendResponse } from "@/types";
import { DriverDetail } from "../driver-detail";
import { DriverAction } from "../driver-review-rules";

export type ActOnDriverInput = {
	readonly driverId: string;
	readonly action: DriverAction;
};

/**
 * Approves, rejects, suspends or unsuspends the Driver and returns their updated detail.
 * No body: the backend stores no reason for a Driver decision.
 * Sensitive: the response carries ID images, bank details and signed file links.
 */
export async function actOnDriver(
	input: ActOnDriverInput,
): Promise<BackendResponse<DriverDetail>> {
	return apiClient<BackendResponse<DriverDetail>>(
		`admin/drivers/${encodeURIComponent(input.driverId)}/${input.action}`,
		{ method: "POST", skipDevLog: true },
	);
}
