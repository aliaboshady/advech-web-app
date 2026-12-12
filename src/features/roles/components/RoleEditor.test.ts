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

/** What the leave guard last asked the router to block on. */
let shouldBlock: () => boolean = () => false;

vi.mock("@tanstack/react-router", () => ({
	useRouter: () => ({}),
	useBlocker: (options: { shouldBlockFn: () => boolean }) => {
		shouldBlock = options.shouldBlockFn;
		return { status: "idle" };
	},
	Link: ({ children }: { children?: unknown }) =>
		createElement("a", null, children as never),
}));

vi.mock("@/hooks/useRequest", () => ({
	default: () => ({ request: async () => undefined, isLoading: false }),
}));

// The API client reads `window` on import.
vi.mock("@/api/apiClient", () => ({ default: {}, apiClient: {} }));

// Reads `window` on import.
vi.mock("@/lib/tokenUtils", () => ({ getAccessToken: () => "token" }));

const { RoleEditor } = await import("./RoleEditor");

const catalog: Permission[] = [
	{ key: "drivers:read", description: "See Drivers" },
	{ key: "drivers:approve", description: "Approve Drivers" },
	{ key: "roles:manage", description: "Manage Roles" },
];

const driverRole: Role = {
	id: "role-drivers",
	name: "Drivers",
	permissions: ["drivers:approve", "retired:permission"],
	adminCount: 1,
	createdAt: "2026-11-01T09:00:00.000Z",
	updatedAt: "2026-11-01T09:00:00.000Z",
};

describe("RoleEditor", () => {
	it("checks the Permissions the Role holds, under named groups", () => {
		const html = render(driverRole);
		expect(checkedState(html, "driversApprove")).toBe("true");
		expect(checkedState(html, "rolesManage")).toBe("false");
		expect(html).toContain("admin.roles.group.drivers");
		expect(html).toContain("admin.roles.group.access");
	});

	it("marks a partly held group as mixed", () => {
		expect(render(driverRole)).toContain('aria-checked="mixed"');
	});

	it("keeps a held Permission the catalog does not list, and says so", () => {
		const html = render(driverRole);
		expect(html).toContain("retired:permission");
		expect(html).toContain("admin.roles.unknownPermission");
	});

	it("warns when Drivers can be approved but not viewed", () => {
		expect(render(driverRole)).toContain("admin.roles.driversReadWarning");
		expect(render(null)).not.toContain("admin.roles.driversReadWarning");
	});

	it("offers Save only once there is something to save", () => {
		expect(render(driverRole)).not.toContain('type="submit"');
		expect(render(null)).toContain('type="submit"');
	});

	it("offers Duplicate and Delete on a saved Role alone", () => {
		expect(render(driverRole)).toContain("admin.roles.duplicate");
		expect(render(null)).not.toContain("admin.roles.duplicate");
		expect(render(null)).not.toContain("admin.roles.delete");
	});

	it("asks before leaving an unsaved copy, but not a blank or unchanged Role", () => {
		render(null, driverRole);
		expect(shouldBlock()).toBe(true);
		render(null);
		expect(shouldBlock()).toBe(false);
		render(driverRole);
		expect(shouldBlock()).toBe(false);
	});

	it("starts a copy with the source's Permissions under a copy name", () => {
		const html = render(null, driverRole);
		expect(html).toContain('value="admin.roles.copyName"');
		expect(checkedState(html, "driversApprove")).toBe("true");
	});
});

function render(existingRole: Role | null, copyOf: Role | null = null): string {
	return renderToStaticMarkup(
		createElement(RoleEditor, {
			roles: [driverRole],
			permissions: catalog,
			access: null,
			existingRole,
			copyOf,
		}),
	);
}

/** `aria-checked` of the box labelled with a known Permission's name. */
function checkedState(html: string, copyId: string): string | undefined {
	const id = html.match(
		new RegExp(
			`<label[^>]*for="([^"]+)"[^>]*>admin\\.roles\\.permission\\.${copyId}\\.name`,
		),
	)?.[1];
	const box = html
		.match(/<button[^>]*>/g)
		?.find((button) => button.includes(`id="${id}"`));
	return box?.match(/aria-checked="([^"]+)"/)?.[1];
}
