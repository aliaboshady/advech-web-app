import {
	Activity,
	Archive,
	ArchiveRestore,
	Ban,
	CircleCheck,
	CirclePlus,
	CircleX,
	FileCheck2,
	KeyRound,
	LockKeyhole,
	LogIn,
	LogOut,
	type LucideIcon,
	Mail,
	MailCheck,
	MessageSquareWarning,
	Pencil,
	RotateCcw,
	ShieldEllipsis,
	ShieldPlus,
	ShieldX,
	ToggleLeft,
	ToggleRight,
	TriangleAlert,
	UserRoundCog,
	UserRoundMinus,
	UserRoundPlus,
} from "lucide-react";

/** Critical = destructive, Notice = warning, Info = success. */
export type AuditSeverity = "critical" | "notice" | "info";

/**
 * What the collapsed row says after who did it:
 * `target` the target's name, `roles` the Role set before and after,
 * `none` nothing (the actor already names the target, as in a sign-in).
 */
export type AuditDetailKind = "target" | "roles" | "none";

type ActionShape = {
	readonly icon: LucideIcon;
	readonly severity: AuditSeverity;
	readonly detail: AuditDetailKind;
};

const shape = (
	icon: LucideIcon,
	severity: AuditSeverity,
	detail: AuditDetailKind = "target",
): ActionShape => ({ icon, severity, detail });

const catalogActions = <P extends string>(prefix: P) =>
	({
		[`${prefix}.created`]: shape(CirclePlus, "info"),
		[`${prefix}.updated`]: shape(Pencil, "info"),
		[`${prefix}.activated`]: shape(ToggleRight, "info"),
		[`${prefix}.deactivated`]: shape(ToggleLeft, "notice"),
	}) as Record<
		`${P}.${"created" | "updated" | "activated" | "deactivated"}`,
		ActionShape
	>;

/**
 * Every action key the backend records, with its icon, severity and detail.
 * Its title is `admin.auditLog.actions.<key>` in the locale files.
 */
const AUDIT_ACTIONS = {
	"advertiser.approved": shape(CircleCheck, "info"),
	"advertiser.rejected": shape(CircleX, "notice"),
	"advertiser.changes_requested": shape(MessageSquareWarning, "notice"),
	"advertiser.suspended": shape(Ban, "critical"),
	"advertiser.unsuspended": shape(RotateCcw, "notice"),
	"driver.approved": shape(CircleCheck, "info"),
	"driver.rejected": shape(CircleX, "notice"),
	"driver.suspended": shape(Ban, "critical"),
	"driver.unsuspended": shape(RotateCcw, "notice"),
	"driver.documents_reviewed": shape(FileCheck2, "info"),
	"role.created": shape(ShieldPlus, "notice"),
	"role.updated": shape(ShieldEllipsis, "notice"),
	"role.deleted": shape(ShieldX, "critical"),
	"admin.role_assigned": shape(UserRoundPlus, "notice", "roles"),
	"admin.role_removed": shape(UserRoundMinus, "notice", "roles"),
	"admin.roles_replaced": shape(UserRoundCog, "notice", "roles"),
	"admin.invited": shape(Mail, "info"),
	"admin.invite_accepted": shape(MailCheck, "info", "none"),
	"admin.login_succeeded": shape(LogIn, "info", "none"),
	"admin.login_failed": shape(TriangleAlert, "critical", "none"),
	"admin.password_reset_requested": shape(KeyRound, "notice", "none"),
	"admin.password_reset_completed": shape(LockKeyhole, "notice", "none"),
	"admin.logged_out": shape(LogOut, "info", "none"),
	...catalogActions("objective"),
	...catalogActions("schedule_preset"),
	...catalogActions("interest"),
	...catalogActions("venue_type"),
	"rejection_reason.created": shape(CirclePlus, "info"),
	"rejection_reason.updated": shape(Pencil, "info"),
	"rejection_reason.retired": shape(Archive, "notice"),
	"rejection_reason.restored": shape(ArchiveRestore, "info"),
} as const satisfies Record<string, ActionShape>;

export type AuditAction = keyof typeof AUDIT_ACTIONS;

export const AUDIT_ACTION_KEYS = Object.keys(AUDIT_ACTIONS) as AuditAction[];

export type AuditActionVisual = ActionShape & {
	readonly known: boolean;
	/** Null for an action the dashboard does not know: show its raw key. */
	readonly titleKey: `admin.auditLog.actions.${AuditAction}` | null;
};

const UNKNOWN: ActionShape = shape(Activity, "info", "target");

export function isKnownAuditAction(action: string): action is AuditAction {
	return Object.hasOwn(AUDIT_ACTIONS, action);
}

/** How an action looks. An unknown key still renders, neutrally. */
export function auditActionVisual(action: string): AuditActionVisual {
	if (!isKnownAuditAction(action)) {
		return { ...UNKNOWN, known: false, titleKey: null };
	}
	return {
		...AUDIT_ACTIONS[action],
		known: true,
		titleKey: `admin.auditLog.actions.${action}`,
	};
}
