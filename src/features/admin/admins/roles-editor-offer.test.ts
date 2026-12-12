import { describe, expect, it } from "vitest";
import type { AdminAccess } from "@/features/access/admin-access";
import { rolesEditorOffer } from "./roles-editor-offer";

const access = (permissions: string[], isSuperAdmin = false): AdminAccess => ({
	isSuperAdmin,
	roles: [],
	permissions,
});
const manager = access(["admins:read", "roles:manage"]);

describe("rolesEditorOffer", () => {
	it("offers the editor on another Admin's page with roles:manage", () => {
		expect(rolesEditorOffer(manager, "usr-me", "usr-other")).toBe("editor");
	});

	it("says another Admin has to do it on the viewer's own page", () => {
		expect(rolesEditorOffer(manager, "usr-me", "usr-me")).toBe("own-page");
		expect(rolesEditorOffer(access([], true), "usr-me", "usr-me")).toBe(
			"own-page",
		);
	});

	it("offers nothing without roles:manage", () => {
		const reader = access(["admins:read", "admins:invite"]);
		expect(rolesEditorOffer(reader, "usr-me", "usr-other")).toBe("none");
		expect(rolesEditorOffer(reader, "usr-me", "usr-me")).toBe("none");
		expect(rolesEditorOffer(null, "usr-me", "usr-other")).toBe("none");
	});

	it("offers nothing until the viewer is known", () => {
		expect(rolesEditorOffer(manager, undefined, "usr-other")).toBe("none");
	});
});
