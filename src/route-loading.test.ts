import { createMemoryHistory, createRouter } from "@tanstack/react-router";
import {
	afterAll,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from "vitest";

/** Start and end of every API call, in order. */
const log: string[] = [];
const session = { token: "advertiser-1" };
const server = { campaignName: "first", campaignsTotal: 1 };

function call<T>(name: string, result: () => T): Promise<T> {
	log.push(`${name}:start`);
	return new Promise((resolve) => {
		setTimeout(() => {
			log.push(`${name}:end`);
			resolve(result());
		}, 5);
	});
}

/** True when `second` was requested without waiting for `first` to answer. */
function overlaps(first: string, second: string): boolean {
	const secondStart = log.indexOf(`${second}:start`);
	return secondStart !== -1 && secondStart < log.indexOf(`${first}:end`);
}

// The app router needs a browser; these tests build their own.
vi.mock("@/router", () => ({ getRouter: () => undefined }));
vi.mock("@/lib/tokenUtils", () => ({
	getAccessToken: () => session.token,
	getUserIdFromToken: (token: string) => token,
	isTokenExpired: () => false,
	clearTokens: () => {},
	refreshAccessToken: async () => false,
}));
vi.mock("@/features/users/api/me", () => ({
	me: () =>
		call("me", () => ({
			data: session.token.startsWith("admin")
				? {
						id: session.token,
						actorType: "ADMIN",
						access: { isSuperAdmin: true, roles: [], permissions: [] },
					}
				: { id: session.token, actorType: "ADVERTISER", access: null },
		})),
}));
vi.mock("@/features/onboarding/api/get-onboarding", () => ({
	getOnboarding: () =>
		call("onboarding", () => ({ data: { status: "APPROVED" } })),
}));
vi.mock("@/features/campaigns/api/get-campaign", () => ({
	getCampaign: () =>
		call("campaign", () => ({
			data: { id: "c1", name: server.campaignName },
		})),
}));
vi.mock("@/features/campaigns/api/list-campaigns", () => ({
	listCampaigns: () =>
		call("campaigns", () => ({
			data: [],
			meta: { total: server.campaignsTotal },
		})),
}));
vi.mock("@/features/lookups/api/get-lookup-options", () => ({
	getLookupOptions: () => call("lookups", () => ({ data: null })),
}));
vi.mock("@/features/roles/api/list-roles", () => ({
	listRoles: () => call("roles", () => ({ data: [{ id: "r1" }] })),
}));
vi.mock("@/features/roles/api/list-permissions", () => ({
	listPermissions: () => call("permissions", () => ({ data: [] })),
}));
vi.mock("@/features/zones/api/list-zones", () => ({
	listZones: () => call("zones", () => ({ data: [] })),
}));

const storage = new Map<string, string>();
const localStorageStub = {
	getItem: (key: string) => storage.get(key) ?? null,
	setItem: (key: string, value: string) => void storage.set(key, value),
	removeItem: (key: string) => void storage.delete(key),
};

beforeAll(() => {
	vi.stubGlobal("localStorage", localStorageStub);
	const windowStub = {
		localStorage: localStorageStub,
		location: { pathname: "/" },
	};
	vi.stubGlobal("window", windowStub);
	vi.stubGlobal("self", windowStub);
	vi.stubGlobal("document", { documentElement: {} });
});
afterAll(() => {
	vi.unstubAllGlobals();
});

async function appAt(path: string) {
	const { routeTree } = await import("./routeTree.gen");
	const router = createRouter({
		routeTree,
		history: createMemoryHistory({ initialEntries: [path] }),
		isServer: false,
	});
	const go = async (to: string) => {
		router.history.push(to);
		await router.load();
	};
	const dataOf = <T>(routeId: string) =>
		router.state.matches.find((match) => match.routeId === routeId)
			?.loaderData as T;
	return { router, go, dataOf };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 30));

type Dashboard = { data: { liveCampaigns: number } };

beforeEach(async () => {
	const { clearCachedMe } = await import("@/features/users/load-cached-me");
	const { clearCachedOnboarding } = await import(
		"@/features/onboarding/load-cached-onboarding"
	);
	clearCachedMe();
	clearCachedOnboarding();
	storage.clear();
	log.length = 0;
	session.token = "advertiser-1";
	server.campaignName = "first";
	server.campaignsTotal = 1;
});

describe("request order", () => {
	it.each([
		"identity",
		"targeting",
	])("asks for the %s step's lookups while the Campaign loads", async (step) => {
		const { router } = await appAt(`/campaigns/c1/${step}`);
		await router.load();
		expect(overlaps("campaign", "lookups")).toBe(true);
	});

	it("asks for the Onboarding state beside me for an Advertiser seen before", async () => {
		await (await appAt("/")).router.load();
		const { clearCachedMe } = await import("@/features/users/load-cached-me");
		const { clearCachedOnboarding } = await import(
			"@/features/onboarding/load-cached-onboarding"
		);
		clearCachedMe();
		clearCachedOnboarding();
		log.length = 0;

		await (await appAt("/")).router.load();

		expect(overlaps("me", "onboarding")).toBe(true);
		expect(log.filter((entry) => entry === "onboarding:start")).toHaveLength(1);
	});

	it("does not ask early for an account it has not seen", async () => {
		await (await appAt("/")).router.load();
		const { clearCachedOnboarding } = await import(
			"@/features/onboarding/load-cached-onboarding"
		);
		clearCachedOnboarding();
		session.token = "someone-else";
		log.length = 0;

		await (await appAt("/")).router.load();

		expect(overlaps("me", "onboarding")).toBe(false);
	});
});

describe("revisits", () => {
	it("shows the dashboard it already has, then refreshes it", async () => {
		const { router, go, dataOf } = await appAt("/");
		await router.load();
		await go("/campaigns/new");
		server.campaignsTotal = 2;

		await go("/");

		expect(dataOf<Dashboard>("/_private/").data.liveCampaigns).toBe(1);
		await settle();
		expect(dataOf<Dashboard>("/_private/").data.liveCampaigns).toBe(2);
	});

	it("never shows one account the dashboard of another", async () => {
		const { router, go, dataOf } = await appAt("/");
		await router.load();
		await go("/campaigns/new");
		server.campaignsTotal = 7;
		session.token = "advertiser-2";

		await go("/");

		expect(dataOf<Dashboard>("/_private/").data.liveCampaigns).toBe(7);
	});

	it("waits for the current Campaign before showing it again", async () => {
		const { router, go, dataOf } = await appAt("/campaigns/c1/identity");
		await router.load();
		await go("/campaigns/new");
		server.campaignName = "renamed";

		await go("/campaigns/c1/identity");

		expect(dataOf<{ name: string }>("/_private/campaigns/$id").name).toBe(
			"renamed",
		);
	});

	it("has the saved Campaign once invalidate resolves", async () => {
		const { router, dataOf } = await appAt("/campaigns/c1/identity");
		await router.load();
		server.campaignName = "saved";

		await router.invalidate();

		expect(dataOf<{ name: string }>("/_private/campaigns/$id").name).toBe(
			"saved",
		);
	});
});

describe("Roles", () => {
	/** Signs an Admin in on a screen of the given width and opens the list. */
	async function openRoles(isWide: boolean) {
		session.token = "admin-1";
		Object.assign(window, { matchMedia: () => ({ matches: isWide }) });
		const { router } = await appAt("/admin/roles");
		await router.load();
		return router.state.location.pathname;
	}

	it("asks for Roles and Permissions side by side", async () => {
		await openRoles(false);
		expect(overlaps("roles", "permissions")).toBe(true);
	});

	it("opens the first Role where both panes fit", async () => {
		expect(await openRoles(true)).toBe("/admin/roles/r1");
	});

	it("stays on the list on a narrow screen", async () => {
		expect(await openRoles(false)).toBe("/admin/roles");
	});
});
