import type { AdminState } from "@/features/admin/admins/admin-summary";
import type { AdvertiserStatus } from "@/features/admin/advertisers/advertiser-summary";
import type { AuditSeverity } from "@/features/admin/audit-log/audit-actions";
import type { DocumentDisplayStatus } from "@/features/admin/drivers/driver-detail";
import type { DriverStatus } from "@/features/admin/drivers/driver-summary";
import type { CampaignStatus } from "@/features/campaigns/types";

export type StatusToken =
	| "success"
	| "warning"
	| "info"
	| "destructive"
	| "neutral";
/** Filled reads as final; soft reads as in-flight or recoverable. */
export type StatusTone = "filled" | "soft";
export type StatusIcon =
	| "check"
	| "clock"
	| "alert"
	| "x"
	| "ban"
	| "radio"
	| "pause"
	| "dot";

export type StatusVisual = {
	readonly token: StatusToken;
	readonly tone: StatusTone;
	readonly labelKey:
		| `admin.admins.states.${AdminState}`
		| `admin.advertisers.statuses.${AdvertiserStatus}`
		| `admin.drivers.statuses.${DriverStatus}`
		| `admin.drivers.documents.statuses.${DocumentDisplayStatus}`
		| `campaigns.statuses.${CampaignStatus}`
		| `admin.auditLog.severity.${AuditSeverity}`;
	readonly icon?: StatusIcon;
};

export type StatusKind =
	| "advertiser"
	| "driver"
	| "document"
	| "campaign"
	| "admin"
	| "audit";
export type StatusOf<K extends StatusKind> = K extends "advertiser"
	? AdvertiserStatus
	: K extends "driver"
		? DriverStatus
		: K extends "document"
			? DocumentDisplayStatus
			: K extends "admin"
				? AdminState
				: K extends "audit"
					? AuditSeverity
					: CampaignStatus;

type Shape = Omit<StatusVisual, "labelKey">;

const SHARED = {
	PENDING_REVIEW: { token: "info", tone: "soft", icon: "clock" },
	NEEDS_CHANGES: { token: "warning", tone: "soft", icon: "alert" },
	APPROVED: { token: "success", tone: "soft", icon: "check" },
	REJECTED: { token: "destructive", tone: "filled", icon: "x" },
} as const satisfies Record<string, Shape>;

// Record over the status unions: a new backend status fails typecheck until mapped.
const ADVERTISER_SHAPES: Record<AdvertiserStatus, Shape> = {
	...SHARED,
	REGISTERED: { token: "neutral", tone: "soft" },
	IN_PROGRESS: { token: "warning", tone: "soft" },
	SUSPENDED: { token: "destructive", tone: "soft", icon: "ban" },
};

/** A Driver's status reads exactly like an Advertiser's. */
const DRIVER_SHAPES: Record<DriverStatus, Shape> = ADVERTISER_SHAPES;

/** A rejected Document is soft: the Driver can fix it by submitting again. */
const DOCUMENT_SHAPES: Record<DocumentDisplayStatus, Shape> = {
	PENDING: { token: "info", tone: "soft", icon: "clock" },
	APPROVED: { token: "success", tone: "soft", icon: "check" },
	REJECTED: { token: "destructive", tone: "soft", icon: "x" },
	NOT_SUBMITTED: { token: "neutral", tone: "soft" },
};

const CAMPAIGN_SHAPES: Record<CampaignStatus, Shape> = {
	...SHARED,
	DRAFT: { token: "neutral", tone: "soft" },
	SCHEDULED: { token: "info", tone: "soft" },
	LIVE: { token: "success", tone: "filled", icon: "radio" },
	COMPLETED: { token: "neutral", tone: "soft" },
	PAUSED: { token: "warning", tone: "soft", icon: "pause" },
	ARCHIVED: { token: "neutral", tone: "soft" },
};

/** An Admin's directory state, with the colours of their nearest statuses. */
const ADMIN_SHAPES: Record<AdminState, Shape> = {
	INVITED: { token: "info", tone: "soft", icon: "clock" },
	ACTIVE: { token: "success", tone: "soft", icon: "check" },
	SUSPENDED: { token: "destructive", tone: "soft", icon: "ban" },
};

/** An Audit event's severity: a soft badge with a dot. */
const AUDIT_SHAPES: Record<AuditSeverity, Shape> = {
	critical: { token: "destructive", tone: "soft", icon: "dot" },
	notice: { token: "warning", tone: "soft", icon: "dot" },
	info: { token: "success", tone: "soft", icon: "dot" },
};

export function statusVisual<K extends StatusKind>(
	kind: K,
	status: StatusOf<K>,
): StatusVisual {
	if (kind === "audit") {
		return {
			...AUDIT_SHAPES[status as AuditSeverity],
			labelKey: `admin.auditLog.severity.${status as AuditSeverity}`,
		};
	}
	if (kind === "admin") {
		return {
			...ADMIN_SHAPES[status as AdminState],
			labelKey: `admin.admins.states.${status as AdminState}`,
		};
	}
	if (kind === "advertiser") {
		return {
			...ADVERTISER_SHAPES[status as AdvertiserStatus],
			labelKey: `admin.advertisers.statuses.${status as AdvertiserStatus}`,
		};
	}
	if (kind === "driver") {
		return {
			...DRIVER_SHAPES[status as DriverStatus],
			labelKey: `admin.drivers.statuses.${status as DriverStatus}`,
		};
	}
	if (kind === "document") {
		return {
			...DOCUMENT_SHAPES[status as DocumentDisplayStatus],
			labelKey: `admin.drivers.documents.statuses.${status as DocumentDisplayStatus}`,
		};
	}
	return {
		...CAMPAIGN_SHAPES[status as CampaignStatus],
		labelKey: `campaigns.statuses.${status as CampaignStatus}`,
	};
}
