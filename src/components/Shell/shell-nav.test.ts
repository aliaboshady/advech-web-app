import { describe, expect, it } from "vitest";
import type { AdminAccess } from "@/features/access/admin-access";
import {
	adminShellNav,
	advertiserShellNav,
	currentShellNav,
	type ShellNavGroup,
	shellUser,
} from "./shell-nav";

const shape = (groups: readonly ShellNavGroup[]) =>
	groups.map((group) => [group.id, group.items.map((item) => item.id)]);

const superAdmin: AdminAccess = {
	isSuperAdmin: true,
	roles: [{ id: "r-super", name: "Super admin" }],
	permissions: [],
};

describe("advertiserShellNav", () => {
	it("puts Dashboard on its own, then Workspace and Account", () => {
		expect(shape(advertiserShellNav())).toEqual([
			["home", ["dashboard"]],
			["workspace", ["campaigns", "zones"]],
			["account", ["billing", "settings"]],
		]);
	});

	it("gives the home group no heading and the others one", () => {
		expect(advertiserShellNav().map((group) => group.labelKey)).toEqual([
			null,
			"shell.groups.workspace",
			"shell.groups.account",
		]);
	});
});

describe("adminShellNav", () => {
	it("groups every screen for a super-admin: Home, Review, Lookups, Access", () => {
		expect(shape(adminShellNav(superAdmin))).toEqual([
			["home", ["home"]],
			["review", ["advertisers", "drivers", "live-map", "past-routes"]],
			[
				"lookups",
				[
					"objectives",
					"interests",
					"venue-types",
					"schedule-presets",
					"rejection-reasons",
				],
			],
			["access", ["admins", "roles", "invites", "audit-log"]],
		]);
	});

	it("drops a group whose every entry the Permissions hide", () => {
		const reviewer: AdminAccess = {
			isSuperAdmin: false,
			roles: [{ id: "r-drivers", name: "Drivers" }],
			permissions: ["drivers:read"],
		};
		expect(shape(adminShellNav(reviewer))).toEqual([
			["home", ["home"]],
			["review", ["advertisers", "drivers"]],
		]);
	});

	it("keeps only the held entry of a partly allowed group", () => {
		const inviter: AdminAccess = {
			isSuperAdmin: false,
			roles: [{ id: "r-invites", name: "Invites" }],
			permissions: ["admins:invite"],
		};
		expect(shape(adminShellNav(inviter))).toEqual([
			["home", ["home"]],
			["review", ["advertisers"]],
			["access", ["invites"]],
		]);
	});

	it("shows nothing when access is unknown", () => {
		expect(adminShellNav(null)).toEqual([]);
	});
});

describe("currentShellNav", () => {
	const advertiser = advertiserShellNav();
	const admin = adminShellNav(superAdmin);
	const current = (groups: readonly ShellNavGroup[], pathname: string) => {
		const found = currentShellNav(groups, pathname);
		return found ? [found.group.id, found.item.id] : null;
	};

	it("marks the dashboard only on the home path itself", () => {
		expect(current(advertiser, "/")).toEqual(["home", "dashboard"]);
		expect(current(advertiser, "/campaigns")).toEqual([
			"workspace",
			"campaigns",
		]);
	});

	it("marks a list entry on its nested pages", () => {
		expect(current(advertiser, "/campaigns/c-1/targeting")).toEqual([
			"workspace",
			"campaigns",
		]);
		expect(current(admin, "/admin/drivers/drv-1")).toEqual([
			"review",
			"drivers",
		]);
	});

	it("marks Admin home only on /admin, not under it", () => {
		expect(current(admin, "/admin")).toEqual(["home", "home"]);
		expect(current(admin, "/admin/roles/new")).toEqual(["access", "roles"]);
	});

	it("tells the entry's own page from a page under it", () => {
		expect(currentShellNav(advertiser, "/campaigns")?.isPage).toBe(true);
		expect(currentShellNav(advertiser, "/campaigns/c-1")?.isPage).toBe(false);
	});

	it("does not match an entry by a shared prefix of its name", () => {
		expect(current(advertiser, "/zonesettings")).toBeNull();
	});

	it("marks nothing on a page the sidebar does not list", () => {
		expect(current(advertiser, "/onboarding")).toBeNull();
	});
});

describe("shellUser", () => {
	const base = {
		email: "ada@example.com",
		firstName: "Ada",
		lastName: "Lovelace",
		imagePath: "",
		access: null,
	};

	it("names an Advertiser in full, with no Role labels", () => {
		expect(shellUser(base)).toEqual({
			name: "Ada Lovelace",
			email: "ada@example.com",
			image: "",
			initials: "AL",
			roles: "",
		});
	});

	it("joins an Admin's Role labels", () => {
		expect(
			shellUser({
				...base,
				access: {
					isSuperAdmin: false,
					roles: [
						{ id: "r1", name: "Reviewer" },
						{ id: "r2", name: "Lookup editor" },
					],
					permissions: [],
				},
			}).roles,
		).toBe("Reviewer · Lookup editor");
	});

	it("falls back to the email when there is no name", () => {
		expect(shellUser({ ...base, firstName: "", lastName: "" }).name).toBe(
			"ada@example.com",
		);
	});

	it("names nobody when no one is signed in", () => {
		expect(shellUser(null).name).toBe("");
	});
});
