import type { DriverStatus } from "../drivers/driver-summary";
import { AdvertiserStatus } from "./advertiser-summary";

/** Rows an Admin must act on stand out in the Advertiser and Driver queues. */
export function isProminentQueueRow(
	status: AdvertiserStatus | DriverStatus,
): boolean {
	return status === "PENDING_REVIEW";
}
