import { describe, expect, it } from "vitest";
import type { AdminAccess } from "@/features/access/admin-access";
import { buildAdminHome } from "./admin-home-data";

const role = { id: "r1", name: "Reviewer" };
const access = (permissions: string[]): AdminAccess => ({
	isSuperAdmin: false,
	roles: [role],
	permissions,
});

const advertisers = { data: [{}, {}, {}], meta: undefined };
const drivers = { data: [{}], meta: { total: 7 } };

describe("buildAdminHome", () => {
	it("counts Advertisers from the list and Drivers from meta", () => {
		const home = buildAdminHome({
			access: access(["drivers:read"]),
			advertisers,
			drivers,
		});
		expect(home.queues).toEqual([
			{ id: "advertisers", href: "/admin/advertisers", count: 3 },
			{ id: "drivers", href: "/admin/drivers", count: 7 },
		]);
	});

	it("prefers meta.total over the length of the page", () => {
		const home = buildAdminHome({
			access: access([]),
			advertisers: { data: [{}], meta: { total: 12 } },
			drivers: null,
		});
		expect(home.queues[0]?.count).toBe(12);
	});

	it("leaves out the Drivers queue without drivers:read", () => {
		const home = buildAdminHome({ access: access([]), advertisers, drivers });
		expect(home.queues.map((queue) => queue.id)).toEqual(["advertisers"]);
	});

	it("shows a super-admin both queues", () => {
		const home = buildAdminHome({
			access: { isSuperAdmin: true, roles: [], permissions: [] },
			advertisers,
			drivers,
		});
		expect(home.queues.map((queue) => queue.id)).toEqual([
			"advertisers",
			"drivers",
		]);
	});

	it("keeps a queue the Admin may open but could not load, with no count", () => {
		const home = buildAdminHome({
			access: access(["drivers:read"]),
			advertisers: null,
			drivers: null,
		});
		expect(home.queues).toEqual([
			{ id: "advertisers", href: "/admin/advertisers", count: null },
			{ id: "drivers", href: "/admin/drivers", count: null },
		]);
	});
});
