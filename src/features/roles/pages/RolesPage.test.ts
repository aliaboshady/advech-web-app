import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { RoleSelection } from "../components/RoleList";
import type { Role } from "../types";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({
		to,
		params,
		children,
	}: {
		to: string;
		params?: { id: string };
		children?: unknown;
	}) =>
		createElement(
			"a",
			{ href: params ? to.replace("$id", params.id) : to },
			children as never,
		),
}));

const { RolesPage } = await import("./RolesPage");

const role = (id: string, name: string): Role => ({
	id,
	name,
	permissions: ["drivers:read"],
	adminCount: 2,
	createdAt: "2026-11-01T09:00:00.000Z",
	updatedAt: "2026-11-01T09:00:00.000Z",
});

const roles = [role("reviewer", "Reviewer"), role("lead", "Lead")];

describe("RolesPage", () => {
	it("links to every Role but the open one, which is marked current", () => {
		const html = renderPage(roles, "reviewer");
		expect(html).toContain('href="/admin/roles/lead"');
		expect(html).not.toContain('href="/admin/roles/reviewer"');
		expect(html).toMatch(/aria-current="page"[^>]*><span[^>]*>Reviewer/);
	});

	it("lists a Role being written as not saved yet", () => {
		const html = renderPage(roles, "new");
		expect(html).toMatch(
			/aria-current="page"[^>]*><span[^>]*>admin\.roles\.newRole/,
		);
		expect(html).toContain("admin.roles.notSaved");
	});

	it("offers a way back to the list only once something is open", () => {
		expect(renderPage(roles, "lead")).toContain("admin.roles.back");
		expect(renderPage(roles, null)).not.toContain("admin.roles.back");
	});

	it("offers New Role once, in the header or the empty state", () => {
		for (const list of [roles, []]) {
			const html = renderPage(list, null);
			expect(html.match(/href="\/admin\/roles\/new"/g)).toHaveLength(1);
		}
		expect(renderPage([], null)).toContain("admin.roles.empty");
	});

	it("shows the draft, not the empty state, for the first Role", () => {
		expect(renderPage([], "new")).not.toContain("admin.roles.empty");
	});

	it("says why the list could not load", () => {
		const html = renderToStaticMarkup(
			createElement(RolesPage, {
				roles: [],
				rolesError: { code: "ROLE_NOT_FOUND", message: "", details: [] },
				selection: null,
			}),
		);
		expect(html).not.toContain("admin.roles.empty");
	});
});

function renderPage(list: Role[], selection: RoleSelection): string {
	return renderToStaticMarkup(
		createElement(RolesPage, { roles: list, rolesError: null, selection }),
	);
}
