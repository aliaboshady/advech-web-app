import type { PermissionKey } from "@/features/access/permission-keys";

/** Where each known Permission's name and description live in the locale files. */
export const PERMISSION_COPY = {
	"drivers:read": "driversRead",
	"drivers:approve": "driversApprove",
	"documents:review": "documentsReview",
	"roles:manage": "rolesManage",
	"admins:invite": "adminsInvite",
	"admins:read": "adminsRead",
	"campaigns:read": "campaignsRead",
	"lookups:manage": "lookupsManage",
	"rejection-reasons:manage": "rejectionReasonsManage",
	"audit:read": "auditRead",
	"locations:read": "locationsRead",
} as const satisfies Record<PermissionKey, string>;

export function permissionCopyId(key: string) {
	return Object.hasOwn(PERMISSION_COPY, key)
		? PERMISSION_COPY[key as PermissionKey]
		: null;
}
