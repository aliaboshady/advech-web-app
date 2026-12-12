import { describe, expect, it } from "vitest";
import ar from "@/i18n/locales/ar.json";
import en from "@/i18n/locales/en.json";
import {
	AUDIT_ACTION_KEYS,
	type AuditSeverity,
	auditActionVisual,
} from "./audit-actions";

const CRITICAL = [
	"admin.login_failed",
	"role.deleted",
	"advertiser.suspended",
	"driver.suspended",
];

const NOTICE = [
	"advertiser.rejected",
	"advertiser.changes_requested",
	"advertiser.unsuspended",
	"driver.rejected",
	"driver.unsuspended",
	"role.created",
	"role.updated",
	"admin.role_assigned",
	"admin.role_removed",
	"admin.roles_replaced",
	"admin.password_reset_requested",
	"admin.password_reset_completed",
	"objective.deactivated",
	"schedule_preset.deactivated",
	"interest.deactivated",
	"venue_type.deactivated",
	"rejection_reason.retired",
];

function lookup(catalog: unknown, path: string): unknown {
	return path
		.split(".")
		.reduce<unknown>(
			(node, key) =>
				typeof node === "object" && node !== null
					? (node as Record<string, unknown>)[key]
					: undefined,
			catalog,
		);
}

describe("auditActionVisual", () => {
	it("knows all 43 actions the backend records", () => {
		expect(AUDIT_ACTION_KEYS).toHaveLength(43);
		expect(new Set(AUDIT_ACTION_KEYS).size).toBe(43);
	});

	it.each(
		AUDIT_ACTION_KEYS,
	)("gives %s a title in both languages and an icon", (action) => {
		const visual = auditActionVisual(action);
		expect(visual.known).toBe(true);
		expect(visual.icon).toBeTruthy();
		const titleKey = `admin.auditLog.actions.${action}`;
		expect(visual.titleKey).toBe(titleKey);
		expect(typeof lookup(en, titleKey)).toBe("string");
		expect(typeof lookup(ar, titleKey)).toBe("string");
	});

	it("rates each action's severity", () => {
		const expected = (action: string): AuditSeverity =>
			CRITICAL.includes(action)
				? "critical"
				: NOTICE.includes(action)
					? "notice"
					: "info";
		for (const action of AUDIT_ACTION_KEYS) {
			expect(auditActionVisual(action).severity, action).toBe(expected(action));
		}
	});

	it("still shows an unknown action, with its raw key and a neutral icon", () => {
		const visual = auditActionVisual("campaign.paused");
		expect(visual.known).toBe(false);
		expect(visual.titleKey).toBeNull();
		expect(visual.severity).toBe("info");
		expect(visual.icon).toBe(auditActionVisual("anything.else").icon);
	});

	it("does not mistake an object property for an action", () => {
		expect(auditActionVisual("toString").known).toBe(false);
		expect(auditActionVisual("__proto__").known).toBe(false);
	});
});
