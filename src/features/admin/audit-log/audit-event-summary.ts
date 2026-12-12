import { auditActionVisual } from "./audit-actions";
import { describeAuditChanges, type Translate } from "./audit-changes";
import type { AuditEvent, AuditTarget } from "./types";

export type AuditEventSummary = {
	/** "Actor, detail", never blank. */
	readonly text: string;
	/** For the avatar; null when there is no name to take them from. */
	readonly initials: string | null;
};

function filled(value: string | null | undefined): string | null {
	const trimmed = value?.trim() ?? "";
	return trimmed.length > 0 ? trimmed : null;
}

/** The target's label, else its id; null when it has neither. */
export function auditTargetName(target: AuditTarget): string | null {
	return filled(target.label) ?? filled(target.id);
}

/** The actor as the details show them: email, else name; null when there is none. */
export function auditActorContact(actor: AuditEvent["actor"]): string | null {
	return actor === null ? null : (filled(actor.email) ?? filled(actor.name));
}

/** Up to two letters: first and last word, or an email's first letter. */
export function initialsOf(text: string): string | null {
	const trimmed = text.trim();
	if (trimmed.length === 0) {
		return null;
	}
	if (trimmed.includes("@")) {
		return trimmed[0].toUpperCase();
	}
	const words = trimmed.split(/\s+/);
	const first = words[0][0];
	const last = words.length > 1 ? words[words.length - 1][0] : "";
	return `${first}${last}`.toUpperCase();
}

function detail(event: AuditEvent, t: Translate): string | null {
	const { detail: kind } = auditActionVisual(event.action);
	if (kind === "none") {
		return null;
	}
	if (kind === "roles") {
		const roles = describeAuditChanges(
			{ ...event, changes: event.changes.filter((c) => c.field === "roles") },
			t,
		)[0];
		if (roles) {
			return roles.from === null
				? roles.to
				: t("admin.auditLog.detail.fromTo", { from: roles.from, to: roles.to });
		}
	}
	return filled(event.target.label);
}

/**
 * The collapsed row: who did it (name, else email, else the target when nobody
 * was signed in), then a short detail from the action.
 */
export function auditEventSummary(
	event: AuditEvent,
	t: Translate,
): AuditEventSummary {
	const who =
		filled(event.actor?.name) ??
		filled(event.actor?.email) ??
		filled(event.target.label);
	const parts = [who, detail(event, t)].filter(
		(part, index, all): part is string =>
			part !== null && all.indexOf(part) === index,
	);
	if (parts.length > 0) {
		return { text: parts.join(", "), initials: who ? initialsOf(who) : null };
	}
	const fallback =
		event.actor === null
			? t("admin.auditLog.noActor")
			: (filled(event.target.id) ?? filled(event.actor.id) ?? event.action);
	return { text: fallback, initials: null };
}
