import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Role } from "@/features/roles/types";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("@tanstack/react-router", () => ({
	Link: ({ to }: { to: string }) => createElement("a", { href: to }),
}));

const { AdminRolesEditor } = await import("./AdminRolesEditor");

const role = (id: string, name: string): Role => ({
	id,
	name,
	permissions: [],
	adminCount: 0,
	createdAt: "",
	updatedAt: "",
});

type Props = Parameters<typeof AdminRolesEditor>[0];

const render = (props: Partial<Props> = {}) =>
	renderToStaticMarkup(
		createElement(AdminRolesEditor, {
			isSuperAdmin: false,
			held: [{ id: "r-1", name: "Reviewer" }],
			roles: [role("r-1", "Reviewer"), role("r-2", "Lookups")],
			selected: ["r-1"],
			isLoading: false,
			isSaving: false,
			loadError: null,
			saveError: null,
			onToggle: () => {},
			onSave: () => {},
			onCancel: () => {},
			...props,
		}),
	);

const saveButton = (html: string) =>
	html.match(/<button[^>]*data-action="save-roles"[^>]*>/)?.[0] ?? "";
const isSaveDisabled = (html: string) =>
	saveButton(html).includes('disabled=""');

describe("AdminRolesEditor", () => {
	it("offers every Role with the current ones ticked", () => {
		const html = render();
		expect(html).toMatch(/aria-pressed="true"(?:(?!<button).)*Reviewer/);
		expect(html).toMatch(/aria-pressed="false"(?:(?!<button).)*Lookups/);
	});

	it("disables Save while nothing has changed", () => {
		expect(isSaveDisabled(render())).toBe(true);
		expect(isSaveDisabled(render({ selected: ["r-1", "r-2"] }))).toBe(false);
	});

	it("allows saving an empty set", () => {
		expect(isSaveDisabled(render({ selected: [] }))).toBe(false);
	});

	it("disables Save while a save is running or the Roles are loading", () => {
		const changed = { selected: ["r-2"] };
		expect(isSaveDisabled(render({ ...changed, isSaving: true }))).toBe(true);
		expect(isSaveDisabled(render({ ...changed, isLoading: true }))).toBe(true);
	});

	it("shows no choices until they have loaded", () => {
		const html = render({ isLoading: true });
		expect(html).not.toContain("aria-pressed");
		expect(html).toContain("admin.admins.roles.loading");
	});

	it("says Roles are only labels for a Super-admin", () => {
		expect(render()).not.toContain("admin.admins.roles.superAdminNote");
		expect(render({ isSuperAdmin: true })).toContain(
			"admin.admins.roles.superAdminNote",
		);
	});

	it("shows why a save was refused", () => {
		expect(render({ saveError: "That Role is gone" })).toContain(
			"That Role is gone",
		);
	});

	it("points at the Roles screen when there are none to give", () => {
		const html = render({ roles: [], held: [], selected: [] });
		expect(html).toContain("admin.admins.roles.none");
		expect(html).toContain('href="/admin/roles"');
	});
});
