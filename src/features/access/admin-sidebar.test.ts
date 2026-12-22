import { describe, expect, it } from "vitest";
import { adminMayOpenPath, visibleAdminSidebarEntries } from "./admin-sidebar";

const home = { id: "home", path: "/admin" };
const lookups = {
	id: "lookups",
	path: "/admin/lookups",
	permissionKey: "lookups:manage",
};
const catalog = [home, lookups];

describe("visibleAdminSidebarEntries", () => {
	it("shows a super-admin every entry, including ones behind a Permission", () => {
		expect(
			visibleAdminSidebarEntries(
				{ isSuperAdmin: true, roles: [], permissions: [] },
				catalog,
			),
		).toEqual([home, lookups]);
	});

	it("shows nothing when access is null", () => {
		expect(visibleAdminSidebarEntries(null, catalog)).toEqual([]);
	});

	it("shows an Admin with no Roles only the entries that are not gated", () => {
		expect(
			visibleAdminSidebarEntries(
				{ isSuperAdmin: false, roles: [], permissions: [] },
				catalog,
			),
		).toEqual([home]);
	});

	it("hides an entry when that Permission is missing", () => {
		expect(
			visibleAdminSidebarEntries(
				{
					isSuperAdmin: false,
					roles: [{ id: "role-drivers", name: "Drivers" }],
					permissions: ["drivers:read"],
				},
				catalog,
			),
		).toEqual([home]);
	});

	it("hides an entry whose Permission key the UI does not know", () => {
		const unknown = {
			id: "review",
			path: "/admin/review",
			permissionKey: "advertisers:review",
		};
		expect(
			visibleAdminSidebarEntries(
				{
					isSuperAdmin: true,
					roles: [],
					permissions: ["advertisers:review"],
				},
				[home, unknown],
			),
		).toEqual([home]);
	});

	it("lets a super-admin open the home path after a refusal is refetched", () => {
		expect(
			adminMayOpenPath(
				{ isSuperAdmin: true, roles: [], permissions: [] },
				"/admin",
			),
		).toBe(true);
	});

	it("keeps an Admin with no Roles off the home path", () => {
		expect(
			adminMayOpenPath(
				{ isSuperAdmin: false, roles: [], permissions: [] },
				"/admin",
			),
		).toBe(false);
	});

	it("opens a gated path only when that Permission is held", () => {
		const lookups = {
			id: "lookups",
			path: "/admin/lookups",
			permissionKey: "lookups:manage",
		};
		expect(
			adminMayOpenPath(
				{
					isSuperAdmin: false,
					roles: [{ id: "role-lookups", name: "Lookup editor" }],
					permissions: ["lookups:manage"],
				},
				"/admin/lookups",
				[home, lookups],
			),
		).toBe(true);
		expect(
			adminMayOpenPath(
				{
					isSuperAdmin: false,
					roles: [{ id: "role-drivers", name: "Drivers" }],
					permissions: ["drivers:read"],
				},
				"/admin/lookups",
				[home, lookups],
			),
		).toBe(false);
	});

	it("shows Admins and opens its pages only with admins:read", () => {
		const reader = {
			isSuperAdmin: false,
			roles: [{ id: "role-directory", name: "Directory" }],
			permissions: ["admins:read"],
		};
		expect(
			visibleAdminSidebarEntries(reader).map((entry) => entry.id),
		).toContain("admins");
		expect(adminMayOpenPath(reader, "/admin/admins")).toBe(true);
		expect(adminMayOpenPath(reader, "/admin/admins/usr-1")).toBe(true);
		const other = {
			isSuperAdmin: false,
			roles: [{ id: "role-access", name: "Access" }],
			permissions: ["roles:manage", "admins:invite"],
		};
		expect(
			visibleAdminSidebarEntries(other).map((entry) => entry.id),
		).not.toContain("admins");
		expect(adminMayOpenPath(other, "/admin/admins")).toBe(false);
		expect(adminMayOpenPath(other, "/admin/admins/usr-1")).toBe(false);
	});

	it("lists home, Advertiser review, Drivers, the Lookup screens, Admins, Roles and invites", () => {
		const superAdmin = {
			isSuperAdmin: true,
			roles: [{ id: "role-super-admin", name: "Super admin" }],
			permissions: ["lookups:manage", "roles:manage", "admins:invite"],
		};
		expect(
			visibleAdminSidebarEntries(superAdmin).map((entry) => entry.id),
		).toEqual([
			"home",
			"advertisers",
			"drivers",
			"live-map",
			"past-routes",
			"objectives",
			"interests",
			"venue-types",
			"schedule-presets",
			"rejection-reasons",
			"admins",
			"roles",
			"invites",
			"audit-log",
		]);
		expect(adminMayOpenPath(superAdmin, "/admin/advertisers")).toBe(true);
		expect(adminMayOpenPath(superAdmin, "/admin/objectives")).toBe(true);
		expect(adminMayOpenPath(superAdmin, "/admin/schedule-presets")).toBe(true);
		expect(adminMayOpenPath(superAdmin, "/admin/roles")).toBe(true);
		expect(adminMayOpenPath(superAdmin, "/admin/invites")).toBe(true);
	});

	it("shows the Audit log and opens it only with audit:read", () => {
		const auditor = {
			isSuperAdmin: false,
			roles: [{ id: "role-audit", name: "Auditor" }],
			permissions: ["audit:read"],
		};
		const other = {
			isSuperAdmin: false,
			roles: [{ id: "role-access", name: "Access" }],
			permissions: ["admins:read", "roles:manage"],
		};
		expect(
			visibleAdminSidebarEntries(auditor).map((entry) => entry.id),
		).toContain("audit-log");
		expect(adminMayOpenPath(auditor, "/admin/audit-log")).toBe(true);
		expect(
			visibleAdminSidebarEntries(other).map((entry) => entry.id),
		).not.toContain("audit-log");
		expect(adminMayOpenPath(other, "/admin/audit-log")).toBe(false);
	});

	it("shows Drivers and opens its pages only with drivers:read", () => {
		const reader = {
			isSuperAdmin: false,
			roles: [{ id: "role-drivers", name: "Drivers" }],
			permissions: ["drivers:read"],
		};
		const other = {
			isSuperAdmin: false,
			roles: [{ id: "role-documents", name: "Documents" }],
			permissions: ["documents:review", "drivers:approve"],
		};
		expect(
			visibleAdminSidebarEntries(reader).map((entry) => entry.id),
		).toContain("drivers");
		expect(adminMayOpenPath(reader, "/admin/drivers")).toBe(true);
		expect(adminMayOpenPath(reader, "/admin/drivers/drv-1")).toBe(true);
		expect(
			visibleAdminSidebarEntries(other).map((entry) => entry.id),
		).not.toContain("drivers");
		expect(adminMayOpenPath(other, "/admin/drivers")).toBe(false);
		expect(adminMayOpenPath(other, "/admin/drivers/drv-1")).toBe(false);
	});

	it("hides the Lookup screens from an Admin without lookups:manage", () => {
		const drivers = {
			isSuperAdmin: false,
			roles: [{ id: "role-drivers", name: "Drivers" }],
			permissions: ["drivers:read"],
		};
		expect(
			visibleAdminSidebarEntries(drivers).map((entry) => entry.id),
		).toEqual(["home", "advertisers", "drivers"]);
		expect(adminMayOpenPath(drivers, "/admin/objectives")).toBe(false);
		expect(adminMayOpenPath(drivers, "/admin/interests")).toBe(false);
		expect(adminMayOpenPath(drivers, "/admin/venue-types")).toBe(false);
		expect(adminMayOpenPath(drivers, "/admin/schedule-presets")).toBe(false);
	});

	it("hides invites from an Admin without admins:invite", () => {
		expect(
			visibleAdminSidebarEntries({
				isSuperAdmin: false,
				roles: [{ id: "role-lookups", name: "Lookups" }],
				permissions: ["lookups:manage"],
			}).map((entry) => entry.id),
		).toEqual([
			"home",
			"advertisers",
			"objectives",
			"interests",
			"venue-types",
			"schedule-presets",
		]);
	});

	it("shows Advertiser review to an Admin who holds no review Permission", () => {
		const access = {
			isSuperAdmin: false,
			roles: [{ id: "role-drivers", name: "Drivers" }],
			permissions: ["drivers:read"],
		};
		expect(visibleAdminSidebarEntries(access).map((entry) => entry.id)).toEqual(
			["home", "advertisers", "drivers"],
		);
		expect(adminMayOpenPath(access, "/admin/advertisers")).toBe(true);
		expect(adminMayOpenPath(access, "/admin/advertisers/adv-acme")).toBe(true);
	});

	it("shows Roles only to an Admin who may manage them", () => {
		const held = {
			isSuperAdmin: false,
			roles: [{ id: "role-roles", name: "Role manager" }],
			permissions: ["roles:manage"],
		};
		expect(visibleAdminSidebarEntries(held).map((entry) => entry.id)).toEqual([
			"home",
			"advertisers",
			"roles",
		]);
		expect(adminMayOpenPath(held, "/admin/roles")).toBe(true);
		expect(adminMayOpenPath(held, "/admin/roles/role-1")).toBe(true);
		const missing = {
			isSuperAdmin: false,
			roles: [{ id: "role-drivers", name: "Drivers" }],
			permissions: ["drivers:read"],
		};
		expect(
			visibleAdminSidebarEntries(missing).map((entry) => entry.id),
		).toEqual(["home", "advertisers", "drivers"]);
		expect(adminMayOpenPath(missing, "/admin/roles")).toBe(false);
	});

	it("opens the invites path only when admins:invite is held", () => {
		const withInvite = {
			isSuperAdmin: false,
			roles: [{ id: "role-invites", name: "Invites" }],
			permissions: ["admins:invite"],
		};
		const withoutInvite = {
			isSuperAdmin: false,
			roles: [{ id: "role-lookups", name: "Lookups" }],
			permissions: ["lookups:manage"],
		};
		expect(adminMayOpenPath(withInvite, "/admin/invites")).toBe(true);
		expect(adminMayOpenPath(withoutInvite, "/admin/invites")).toBe(false);
	});

	it("shows the Rejection reason catalog only with rejection-reasons:manage", () => {
		const manager = {
			isSuperAdmin: false,
			roles: [{ id: "role-reasons", name: "Reason manager" }],
			permissions: ["rejection-reasons:manage"],
		};
		const reviewer = {
			isSuperAdmin: false,
			roles: [{ id: "role-documents", name: "Documents" }],
			permissions: ["documents:review", "drivers:read"],
		};
		expect(
			visibleAdminSidebarEntries(manager).map((entry) => entry.id),
		).toContain("rejection-reasons");
		expect(adminMayOpenPath(manager, "/admin/rejection-reasons")).toBe(true);
		expect(
			visibleAdminSidebarEntries(reviewer).map((entry) => entry.id),
		).not.toContain("rejection-reasons");
		expect(adminMayOpenPath(reviewer, "/admin/rejection-reasons")).toBe(false);
	});
});
