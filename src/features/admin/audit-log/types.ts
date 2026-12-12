/** The categories the backend files each action under; the tabs filter on them. */
export const AUDIT_CATEGORIES = [
	"auth",
	"access",
	"advertisers",
	"drivers",
	"catalogs",
] as const;

export type AuditCategory = (typeof AUDIT_CATEGORIES)[number];

/** Any JSON value: a change's `from` and `to` may be a list or an object. */
export type AuditJsonValue =
	| string
	| number
	| boolean
	| null
	| readonly AuditJsonValue[]
	| { readonly [key: string]: AuditJsonValue };

export type AuditChange = {
	readonly field: string;
	readonly from: AuditJsonValue;
	readonly to: AuditJsonValue;
};

export type AuditActor = {
	readonly id: string;
	readonly name: string | null;
	readonly email: string | null;
};

export type AuditTarget = {
	readonly type: string;
	readonly id: string | null;
	readonly label: string | null;
};

/** One Audit event: what an Admin did, to what, and what changed. */
export type AuditEvent = {
	readonly id: string;
	/** A stable key such as `advertiser.suspended`; the dashboard owns its title. */
	readonly action: string;
	readonly category: string;
	readonly occurredAt: string;
	/** Null when nobody was signed in (a failed login, a reset request). */
	readonly actor: AuditActor | null;
	readonly target: AuditTarget;
	readonly changes: readonly AuditChange[];
	readonly reason: string | null;
	readonly ipAddress: string | null;
	readonly sessionId: string | null;
};
