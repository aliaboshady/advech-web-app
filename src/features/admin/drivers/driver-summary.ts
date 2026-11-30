export const DRIVER_STATUSES = [
	"REGISTERED",
	"IN_PROGRESS",
	"PENDING_REVIEW",
	"NEEDS_CHANGES",
	"APPROVED",
	"REJECTED",
	"SUSPENDED",
] as const;

export type DriverStatus = (typeof DRIVER_STATUSES)[number];

/** One row of the admin Driver list. */
export type DriverSummary = {
	readonly id: string;
	readonly status: DriverStatus;
	readonly firstName: string | null;
	readonly lastName: string | null;
	readonly phone: string | null;
	readonly governorate: string | null;
	readonly city: string | null;
	readonly createdAt: string;
	readonly updatedAt: string;
};

export const DRIVER_QUEUE_ALL = "ALL";

/** Status sent to the list, or every status when the filter is widened. */
export type DriverQueueStatusFilter = DriverStatus | typeof DRIVER_QUEUE_ALL;

export const DEFAULT_DRIVER_QUEUE_STATUS: DriverQueueStatusFilter =
	"PENDING_REVIEW";
