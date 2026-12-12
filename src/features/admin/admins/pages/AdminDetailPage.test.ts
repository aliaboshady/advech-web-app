import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminDetail } from "../admin-summary";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

const viewer = vi.hoisted(() => ({
	id: "usr-viewer",
	permissions: ["admins:read"],
}));
vi.mock("@tanstack/react-router", () => ({
	Link: ({ to, children }: { to: string; children: ReactNode }) =>
		createElement("a", { href: to }, children),
	useRouteContext: () => ({
		me: {
			id: viewer.id,
			access: {
				isSuperAdmin: false,
				roles: [],
				permissions: viewer.permissions,
			},
		},
	}),
}));

// A static render never runs the requests, so their results are handed in.
const detail = vi.hoisted(() => ({
	admin: null as unknown,
	isLoading: false,
	error: undefined as unknown,
}));
vi.mock("../use-admin-detail", () => ({
	useAdminDetail: () => ({
		admin: detail.admin,
		isLoading: detail.isLoading,
		error: detail.error,
		setAdmin: () => {},
		reload: async () => detail.admin,
	}),
}));

const catalog = vi.hoisted(() => ({ requested: undefined as unknown }));
vi.mock("../use-permission-descriptions", () => ({
	usePermissionDescriptions: (isAllowed: boolean) => {
		catalog.requested = isAllowed;
		return new Map(
			isAllowed ? [["drivers:read", "See Drivers and their files"]] : [],
		);
	},
}));

vi.mock("../use-role-assignment", () => ({
	useRoleAssignment: () => ({
		isOpen: false,
		roles: null,
		selected: [],
		isLoading: false,
		isSaving: false,
		loadError: null,
		saveError: null,
		open: () => {},
		close: () => {},
		toggle: () => {},
		save: () => {},
	}),
}));

const { AdminDetailPage } = await import("./AdminDetailPage");

const mona: AdminDetail = {
	id: "usr-1",
	email: "mona@example.com",
	firstName: "Mona",
	lastName: "Adel",
	status: "ACTIVE",
	state: "SUSPENDED",
	isSuperAdmin: false,
	roles: [{ id: "r-1", name: "Onboarding Reviewer" }],
	createdAt: "2026-11-01T09:00:00.000Z",
	permissions: ["drivers:read", "brand-new:permission"],
};

const render = () =>
	renderToStaticMarkup(createElement(AdminDetailPage, { userId: "usr-1" }));

describe("AdminDetailPage", () => {
	beforeEach(() => {
		viewer.id = "usr-viewer";
		viewer.permissions = ["admins:read"];
		detail.admin = mona;
		detail.isLoading = false;
		detail.error = undefined;
	});

	it("shows who the Admin is, their state and Roles", () => {
		const html = render();
		expect(html).toContain("Mona Adel");
		expect(html).toContain("mona@example.com");
		expect(html).toContain('data-status="SUSPENDED"');
		expect(html).toContain("Onboarding Reviewer");
		expect(html).toContain("admin.admins.detail.createdAt");
	});

	it("uses the email as the title of an Admin with no name", () => {
		detail.admin = { ...mona, firstName: null, lastName: null };
		expect(render()).toMatch(/<h1[^>]*>mona@example\.com<\/h1>/);
	});

	it("lists every Permission key, including ones it does not know", () => {
		const html = render();
		expect(html).toContain("drivers:read");
		expect(html).toContain("brand-new:permission");
	});

	it("shows descriptions only to a viewer with roles:manage", () => {
		expect(render()).not.toContain("See Drivers and their files");
		expect(catalog.requested).toBe(false);
		viewer.permissions = ["admins:read", "roles:manage"];
		expect(render()).toContain("See Drivers and their files");
		expect(catalog.requested).toBe(true);
	});

	it("says a Super-admin holds every Permission", () => {
		detail.admin = { ...mona, isSuperAdmin: true, roles: [] };
		const html = render();
		expect(html).toContain("admin.admins.superAdmin");
		expect(html).toContain("admin.admins.detail.everyPermission");
		expect(html).not.toContain("admin.admins.detail.noAccess");
	});

	it("says an Admin with no Roles and no Permissions has no access yet", () => {
		detail.admin = { ...mona, roles: [], permissions: [] };
		expect(render()).toContain("admin.admins.detail.noAccess");
	});

	it("shows not found, with a way back to the list", () => {
		detail.admin = null;
		detail.error = {
			code: "ADMIN_NOT_FOUND",
			message: "nope",
			details: [],
		};
		const html = render();
		expect(html).toContain("admin.admins.detail.notFoundTitle");
		expect(html).toContain("Admin not found");
		expect(html).toContain('href="/admin/admins"');
		expect(html).toContain("admin.admins.detail.back");
	});

	it("offers the Role editor only with roles:manage", () => {
		expect(render()).not.toContain("admin.admins.roles.edit");
		viewer.permissions = ["admins:read", "roles:manage"];
		expect(render()).toContain("admin.admins.roles.edit");
	});

	it("offers no editor on the viewer's own page, and says why", () => {
		viewer.id = "usr-1";
		viewer.permissions = ["admins:read", "roles:manage"];
		const html = render();
		expect(html).toContain("admin.admins.roles.ownPage");
		expect(html).not.toContain("admin.admins.roles.edit");
	});

	it("opens the viewer's own page like any other", () => {
		viewer.id = "usr-1";
		expect(render()).toContain("mona@example.com");
	});
});
