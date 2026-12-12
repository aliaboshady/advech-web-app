import { describe, expect, it } from "vitest";
import type { Translate } from "./audit-changes";
import {
	auditEventSummary,
	auditTargetName,
	initialsOf,
} from "./audit-event-summary";
import type { AuditEvent } from "./types";

const t: Translate = (key, options) =>
	options ? `${key}(${JSON.stringify(options)})` : key;

function event(overrides: Partial<AuditEvent>): AuditEvent {
	return {
		id: "evt-1",
		action: "advertiser.suspended",
		category: "advertisers",
		occurredAt: "2026-12-12T14:14:00.000Z",
		actor: { id: "u-1", name: "Sara Ali", email: "sara@advech.io" },
		target: { type: "advertiser", id: "adv-1", label: "Acme Foods" },
		changes: [],
		reason: null,
		ipAddress: null,
		sessionId: null,
		...overrides,
	};
}

describe("auditEventSummary", () => {
	it("names the actor, then the target", () => {
		expect(auditEventSummary(event({}), t)).toEqual({
			text: "Sara Ali, Acme Foods",
			initials: "SA",
		});
	});

	it("falls back to the actor's email when there is no name", () => {
		expect(
			auditEventSummary(
				event({ actor: { id: "u-1", name: null, email: "sara@advech.io" } }),
				t,
			),
		).toEqual({ text: "sara@advech.io, Acme Foods", initials: "S" });
	});

	it("names the target when there is no actor, without saying it twice", () => {
		expect(
			auditEventSummary(
				event({
					action: "admin.login_failed",
					actor: null,
					target: { type: "admin", id: "u-2", label: "Omar Said" },
				}),
				t,
			),
		).toEqual({ text: "Omar Said", initials: "OS" });
	});

	it("shows a Role change as before and after", () => {
		const summary = auditEventSummary(
			event({
				action: "admin.roles_replaced",
				target: { type: "admin", id: "u-2", label: "Omar Said" },
				changes: [
					{
						field: "roles",
						from: [{ id: "r-1", name: "Member" }],
						to: [{ id: "r-2", name: "Reviewer" }],
					},
				],
			}),
			t,
		);
		expect(summary.text).toBe(
			'Sara Ali, admin.auditLog.detail.fromTo({"from":"Member","to":"Reviewer"})',
		);
	});

	it("adds nothing after a sign-in, where the actor is the target", () => {
		expect(
			auditEventSummary(
				event({
					action: "admin.login_succeeded",
					target: { type: "admin", id: "u-1", label: "Sara Ali" },
				}),
				t,
			).text,
		).toBe("Sara Ali");
	});

	it("never shows null or a blank row", () => {
		const bare = auditEventSummary(
			event({
				actor: null,
				target: { type: "admin", id: null, label: null },
			}),
			t,
		);
		expect(bare).toEqual({ text: "admin.auditLog.noActor", initials: null });
		const unnamed = auditEventSummary(
			event({
				actor: { id: "u-1", name: null, email: null },
				target: { type: "advertiser", id: "adv-1", label: null },
			}),
			t,
		);
		expect(unnamed.text).toBe("adv-1");
		expect(unnamed.text).not.toContain("null");
		const blank = auditEventSummary(
			event({
				actor: { id: "u-1", name: "  ", email: "" },
				target: { type: "advertiser", id: "adv-1", label: "  " },
			}),
			t,
		);
		expect(blank.text).toBe("adv-1");
	});
});

describe("auditTargetName", () => {
	it("uses the label, else the id, else a dash", () => {
		expect(auditTargetName({ type: "role", id: "r-1", label: "Support" })).toBe(
			"Support",
		);
		expect(auditTargetName({ type: "role", id: "r-1", label: null })).toBe(
			"r-1",
		);
		expect(auditTargetName({ type: "role", id: null, label: null })).toBeNull();
	});
});

describe("initialsOf", () => {
	it("takes the first and last word's first letters, or an email's first", () => {
		expect(initialsOf("sara ali hassan")).toBe("SH");
		expect(initialsOf("Omar")).toBe("O");
		expect(initialsOf("omar@advech.io")).toBe("O");
		expect(initialsOf("سارة علي")).toBe("سع");
		expect(initialsOf("  ")).toBeNull();
	});
});
