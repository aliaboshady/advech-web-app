import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuditLogState } from "../audit-log-state";
import type { AuditEvent } from "../types";
import type { AuditLog } from "../use-audit-log";

const admin = vi.hoisted(() => ({
	access: {
		isSuperAdmin: false,
		roles: [{ id: "r-audit", name: "Auditor" }],
		permissions: ["audit:read"] as string[],
	},
}));

const hook = vi.hoisted(() => ({ calls: 0, log: null as unknown }));

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, unknown>) =>
			options ? `${key}${JSON.stringify(options)}` : key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	useRouteContext: () => ({ me: { access: admin.access } }),
}));

vi.mock("../use-audit-log", () => ({
	useAuditLog: () => {
		hook.calls += 1;
		return hook.log;
	},
}));

vi.mock("@/api/apiClient", () => ({ apiClient: vi.fn() }));

const { AuditLogPage } = await import("./AuditLogPage");
const { AuditEventDetails } = await import("../components/AuditEventItem");

const NOW = new Date(2026, 11, 12, 15, 0);

function auditEvent(overrides: Partial<AuditEvent> = {}): AuditEvent {
	return {
		id: "cm4abc123",
		action: "advertiser.suspended",
		category: "advertisers",
		occurredAt: new Date(2026, 11, 12, 14, 14).toISOString(),
		actor: { id: "u-1", name: "Sara Ali", email: "sara@advech.io" },
		target: { type: "advertiser", id: "adv-1", label: "Acme Foods" },
		changes: [{ field: "status", from: "APPROVED", to: "SUSPENDED" }],
		reason: null,
		ipAddress: null,
		sessionId: null,
		...overrides,
	};
}

function state(overrides: Partial<AuditLogState>): AuditLogState {
	return {
		generation: 1,
		query: { to: NOW.toISOString() },
		status: "ready",
		events: [],
		page: 1,
		meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
		error: null,
		...overrides,
	};
}

function log(overrides: Partial<AuditLog> = {}): AuditLog {
	return {
		search: {},
		state: state({}),
		hasMore: false,
		reload: () => undefined,
		loadMore: () => undefined,
		exportCsv: () => undefined,
		isExporting: false,
		isExported: false,
		setFilters: () => undefined,
		...overrides,
	};
}

function renderPage(): string {
	vi.setSystemTime(NOW);
	return renderToStaticMarkup(createElement(AuditLogPage));
}

describe("AuditLogPage", () => {
	beforeEach(() => {
		admin.access = {
			isSuperAdmin: false,
			roles: [{ id: "r-audit", name: "Auditor" }],
			permissions: ["audit:read"],
		};
		hook.calls = 0;
		hook.log = log();
	});

	it("shows no access, and asks for nothing, without audit:read", () => {
		admin.access.permissions = ["admins:read"];
		const html = renderPage();
		expect(html).toContain("admin.noAccess.permissionDenied");
		expect(hook.calls).toBe(0);
	});

	it("shows the title, the event count and the export", () => {
		hook.log = log({
			state: state({
				events: [auditEvent()],
				meta: { page: 1, limit: 20, total: 12, totalPages: 1 },
			}),
		});
		const html = renderPage();
		expect(html).toContain("admin.auditLog.title");
		expect(html).toContain("admin.auditLog.eventCount{&quot;count&quot;:12}");
		expect(html).toContain("admin.auditLog.export.button");
	});

	it("groups events under day headings, each with its title, severity and actor", () => {
		hook.log = log({
			state: state({
				events: [
					auditEvent(),
					auditEvent({
						id: "cm4def",
						action: "admin.login_succeeded",
						occurredAt: new Date(2026, 11, 11, 9, 5).toISOString(),
						target: { type: "admin", id: "u-1", label: "Sara Ali" },
						changes: [],
					}),
				],
				meta: { page: 1, limit: 20, total: 2, totalPages: 1 },
			}),
		});
		const html = renderPage();
		expect(html).toContain("admin.auditLog.days.today");
		expect(html).toContain("admin.auditLog.days.yesterday");
		expect(html).toContain("admin.auditLog.actions.advertiser.suspended");
		expect(html).toContain("admin.auditLog.severity.critical");
		expect(html).toContain("Sara Ali, Acme Foods");
		expect(html).toContain(">SA<");
	});

	it("renders an action it does not know by its raw key", () => {
		hook.log = log({
			state: state({
				events: [auditEvent({ action: "campaign.paused" })],
				meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
			}),
		});
		const html = renderPage();
		expect(html).toContain("campaign.paused");
		expect(html).toContain("admin.auditLog.severity.info");
	});

	it("never shows null for an event with no actor or label", () => {
		hook.log = log({
			state: state({
				events: [
					auditEvent({
						action: "admin.login_failed",
						actor: null,
						target: { type: "admin", id: null, label: null },
						changes: [],
					}),
				],
				meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
			}),
		});
		const html = renderPage();
		expect(html).toContain("admin.auditLog.noActor");
		expect(html).not.toMatch(/>\s*null\s*</);
	});

	it("offers Load more only while more events match", () => {
		hook.log = log({
			state: state({
				events: [auditEvent()],
				meta: { page: 1, limit: 20, total: 40, totalPages: 2 },
			}),
			hasMore: true,
		});
		expect(renderPage()).toContain("admin.auditLog.loadMore");
		hook.log = log({
			state: state({
				events: [auditEvent()],
				meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
			}),
		});
		expect(renderPage()).not.toContain("admin.auditLog.loadMore");
	});

	it("shows a skeleton while the first page loads", () => {
		hook.log = log({ state: state({ status: "loading", meta: null }) });
		const html = renderPage();
		expect(html).toContain('aria-label="admin.auditLog.loading"');
		expect(html).not.toContain("admin.auditLog.eventCount");
	});

	it("shows a load error with a retry", () => {
		hook.log = log({
			state: state({ status: "error", error: new Error("down"), meta: null }),
		});
		const html = renderPage();
		expect(html).toContain("admin.auditLog.loadError");
		expect(html).toContain("admin.auditLog.retry");
	});

	it("says nothing matches a filter, and offers any dates", () => {
		hook.log = log({ search: { category: "auth" } });
		const html = renderPage();
		expect(html).toContain("admin.auditLog.noMatch.title");
		expect(html).toContain("admin.auditLog.noMatch.showAnyDates");
	});

	it("says the log is empty when no filter narrows it", () => {
		hook.log = log({ search: { range: "any" } });
		const html = renderPage();
		expect(html).toContain("admin.auditLog.empty.title");
		expect(html).not.toContain("admin.auditLog.noMatch.showAnyDates");
	});

	it("shows the category tabs, the picked one selected", () => {
		hook.log = log({ search: { category: "access" } });
		const html = renderPage();
		for (const tab of [
			"all",
			"auth",
			"access",
			"advertisers",
			"drivers",
			"catalogs",
		]) {
			expect(html).toContain(`admin.auditLog.categories.${tab}`);
		}
		expect(html).toMatch(
			/aria-selected="true"[^>]*>admin\.auditLog\.categories\.access</,
		);
	});

	it("disables the export in its pending state while the file is prepared", () => {
		hook.log = log({ isExporting: true });
		const html = renderPage();
		expect(html).toMatch(
			/<button[^>]*disabled=""[^>]*aria-busy="true"[^>]*data-progress="pending"/,
		);
		// The label stays for screen readers; the spinner takes its place.
		expect(html).toContain('<span class="sr-only"><svg');
		expect(html).toContain("lucide-loader-circle");
	});
});

describe("AuditEventDetails", () => {
	it("shows target, actor, source, session, changes, reason and the reference", () => {
		const html = renderToStaticMarkup(
			createElement(AuditEventDetails, {
				event: auditEvent({
					ipAddress: "192.0.2.22",
					sessionId: "sess-5d1c",
					reason: "Unpaid invoices",
				}),
			}),
		);
		expect(html).toContain("Acme Foods");
		expect(html).toContain("sara@advech.io");
		expect(html).toContain("192.0.2.22");
		expect(html).toContain("sess-5d1c");
		expect(html).toContain("admin.advertisers.statuses.APPROVED");
		expect(html).toContain("admin.advertisers.statuses.SUSPENDED");
		expect(html).toContain("Unpaid invoices");
		expect(html).toContain("cm4abc123");
		expect(html).toContain("admin.auditLog.details.copyReference");
	});

	it("names an actor with no email or name by their id", () => {
		const html = renderToStaticMarkup(
			createElement(AuditEventDetails, {
				event: auditEvent({ actor: { id: "u-7", name: " ", email: "" } }),
			}),
		);
		expect(html).toContain("u-7");
		expect(html).not.toContain("admin.auditLog.noActor");
	});

	it("renders cleanly with no actor, source, session, reason or changes", () => {
		const html = renderToStaticMarkup(
			createElement(AuditEventDetails, {
				event: auditEvent({
					actor: null,
					target: { type: "admin", id: "u-2", label: null },
					changes: [],
				}),
			}),
		);
		expect(html).toContain("admin.auditLog.noActor");
		expect(html).toContain("u-2");
		expect(html.match(/—/g)).toHaveLength(2);
		expect(html).not.toContain("admin.auditLog.details.changes");
		expect(html).not.toContain("admin.auditLog.details.reason");
		expect(html).not.toMatch(/>\s*null\s*</);
	});
});
