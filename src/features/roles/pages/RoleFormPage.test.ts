import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Permission, Role } from "../types";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	useRouter: () => ({}),
	Link: () => null,
}));

vi.mock("@/components/Breadcrumb", () => ({ default: () => null }));

vi.mock("@/hooks/useRequest", () => ({
	default: () => ({ request: async () => undefined, isLoading: false }),
}));

// The API client reads `window` on import.
vi.mock("@/api/apiClient", () => ({ default: {}, apiClient: {} }));

const { RoleFormPage } = await import("./RoleFormPage");

const catalog: Permission[] = [
	{ key: "drivers:read", description: "See Drivers" },
	{ key: "roles:manage", description: "Manage Roles" },
];

const driverRole: Role = {
	id: "role-drivers",
	name: "Drivers",
	permissions: ["drivers:read", "retired:permission"],
	adminCount: 1,
	createdAt: "2026-11-01T09:00:00.000Z",
	updatedAt: "2026-11-01T09:00:00.000Z",
};

describe("RoleFormPage", () => {
	it("shows each Permission as a toggle, pressed when the Role holds it", () => {
		const html = renderPage(driverRole);
		const held = toggleContaining(html, "drivers:read");
		expect(held).toContain('aria-pressed="true"');
		expect(held).toContain("See Drivers");
		expect(toggleContaining(html, "roles:manage")).toContain(
			'aria-pressed="false"',
		);
	});

	it("never submits the form when a Permission is toggled", () => {
		const html = renderPage(driverRole);
		expect(toggleContaining(html, "roles:manage")).toContain('type="button"');
	});

	it("keeps a held Permission the catalog does not list, and says so", () => {
		const toggle = toggleContaining(
			renderPage(driverRole),
			"retired:permission",
		);
		expect(toggle).toContain('aria-pressed="true"');
		expect(toggle).toContain("admin.roles.unknownPermission");
	});

	it("names the Permission group", () => {
		expect(renderPage(null)).toMatch(
			/<legend[^>]*>admin\.roles\.permissions<\/legend>/,
		);
	});

	it("saves from one submit button", () => {
		const html = renderPage(null);
		expect(html.match(/type="submit"/g)).toHaveLength(1);
		expect(html).toContain("admin.roles.save");
	});
});

function renderPage(existingRole: Role | null): string {
	return renderToStaticMarkup(
		createElement(RoleFormPage, {
			mode: existingRole ? "edit" : "create",
			permissions: catalog,
			existingRole,
			roleError: null,
		}),
	);
}

function toggleContaining(html: string, text: string): string {
	const toggle = html
		.match(/<button[\s\S]*?<\/button>/g)
		?.find((candidate) => candidate.includes(text));
	if (!toggle) {
		throw new Error(`No toggle contains ${text}`);
	}
	return toggle;
}
