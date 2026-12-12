import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminSummary } from "../admin-summary";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

const viewer = vi.hoisted(() => ({ permissions: ["admins:read"] }));
vi.mock("@tanstack/react-router", () => ({
	Link: ({
		to,
		params,
		children,
	}: {
		to: string;
		params?: { userId: string };
		children: ReactNode;
	}) =>
		createElement(
			"a",
			{ href: params ? to.replace("$userId", params.userId) : to },
			children,
		),
	useRouteContext: () => ({
		me: {
			access: {
				isSuperAdmin: false,
				roles: [],
				permissions: viewer.permissions,
			},
		},
	}),
}));

// A static render never runs the request, so the directory is handed in.
const list = vi.hoisted(() => ({
	rows: [] as unknown[] | undefined,
	isLoading: false,
	state: "ALL",
	search: "",
	error: undefined as Error | undefined,
}));
vi.mock("../use-admin-directory", () => ({
	useAdminDirectory: () => ({
		data: list.rows && {
			success: true,
			data: list.rows,
			meta: { page: 1, limit: 10, total: list.rows.length, totalPages: 1 },
		},
		isLoading: list.isLoading,
		error: list.error,
		state: list.state,
		debouncedSearch: list.search,
		search: list.search,
		page: 1,
		limit: 10,
		sortBy: "createdAt",
		sortType: "desc",
		setPage: () => {},
		setLimit: () => {},
		setSearch: () => {},
		setSort: () => {},
		setState: () => {},
	}),
}));

const { AdminDirectoryPage } = await import("./AdminDirectoryPage");

const mona: AdminSummary = {
	id: "usr-1",
	email: "mona@example.com",
	firstName: "Mona",
	lastName: "Adel",
	status: "ACTIVE",
	state: "ACTIVE",
	isSuperAdmin: false,
	roles: [{ id: "r-1", name: "Onboarding Reviewer" }],
	createdAt: "2026-11-01T09:00:00.000Z",
};

const render = () => renderToStaticMarkup(createElement(AdminDirectoryPage));

describe("AdminDirectoryPage", () => {
	beforeEach(() => {
		viewer.permissions = ["admins:read"];
		list.rows = [mona];
		list.isLoading = false;
		list.state = "ALL";
		list.search = "";
		list.error = undefined;
	});

	it("shows each Admin with their email and Roles, linking to their page", () => {
		const html = render();
		expect(html).toContain("Mona Adel");
		expect(html).toContain("mona@example.com");
		expect(html).toContain("Onboarding Reviewer");
		expect(html).toContain('href="/admin/admins/usr-1"');
	});

	it("shows the email in place of a missing name", () => {
		list.rows = [{ ...mona, firstName: null, lastName: null }];
		expect(render()).toMatch(
			/href="\/admin\/admins\/usr-1"[^>]*>mona@example\.com</,
		);
	});

	it("badges the directory state, not the User status", () => {
		list.rows = [{ ...mona, status: "ACTIVE", state: "INVITED" }];
		const html = render();
		expect(html).toContain('data-status="INVITED"');
		expect(html).toContain("admin.admins.states.INVITED");
	});

	it("reads a Super-admin with no Roles as Super-admin, not as no access", () => {
		list.rows = [{ ...mona, isSuperAdmin: true, roles: [] }];
		const html = render();
		expect(html).toContain("admin.admins.superAdmin");
		expect(html).not.toContain("admin.admins.noRoles");
	});

	it("says an Admin without Roles has none", () => {
		list.rows = [{ ...mona, roles: [] }];
		expect(render()).toContain("admin.admins.noRoles");
	});

	it("allows at most 100 characters of search", () => {
		expect(render()).toMatch(/maxLength="100"/i);
	});

	it("links to Invites only with admins:invite", () => {
		expect(render()).not.toContain('href="/admin/invites"');
		viewer.permissions = ["admins:read", "admins:invite"];
		expect(render()).toContain('href="/admin/invites"');
	});

	it("tells an empty directory from a search that matches nothing", () => {
		list.rows = [];
		expect(render()).toContain("admin.admins.empty.title");
		list.state = "SUSPENDED";
		expect(render()).toContain("admin.admins.noMatch.title");
		list.state = "ALL";
		list.search = "zz";
		expect(render()).toContain("admin.admins.noMatch.title");
	});

	it("claims nothing while loading", () => {
		list.rows = undefined;
		list.isLoading = true;
		const html = render();
		expect(html).not.toContain("admin.admins.empty.title");
		expect(html).not.toContain("admin.admins.noMatch.title");
	});

	it("says the directory could not be loaded", () => {
		list.rows = undefined;
		list.error = new Error("boom");
		expect(render()).toContain("admin.admins.loadError");
	});
});
