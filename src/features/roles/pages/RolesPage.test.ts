import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Role } from "../types";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({ to, children }: { to: string; children: ReactNode }) =>
		createElement("a", { href: to }, children),
}));

// A static render never opens the dialog.
vi.mock("../components/DeleteRoleDialog", () => ({
	DeleteRoleDialog: () => null,
}));

const { RolesPage } = await import("./RolesPage");

const reviewer: Role = {
	id: "role-reviewer",
	name: "Reviewer",
	permissions: ["advertisers:review"],
	adminCount: 2,
	createdAt: "2026-11-01T09:00:00.000Z",
	updatedAt: "2026-11-01T09:00:00.000Z",
};

describe("RolesPage", () => {
	it("offers Create Role once, in the page header, when there are Roles", () => {
		const html = renderPage([reviewer]);
		expect(header(html)).toContain("admin.roles.create");
		expect(html.match(/href="\/admin\/roles\/new"/g)).toHaveLength(1);
	});

	it("moves Create Role into the empty state when there are none", () => {
		const html = renderPage([]);
		expect(html).toContain("admin.roles.empty");
		expect(header(html)).not.toContain("admin.roles.create");
		expect(html.match(/href="\/admin\/roles\/new"/g)).toHaveLength(1);
	});
});

function renderPage(roles: Role[]): string {
	return renderToStaticMarkup(createElement(RolesPage, { roles }));
}

function header(html: string): string {
	return html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? "";
}
