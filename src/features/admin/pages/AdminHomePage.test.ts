import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { AdminAccess } from "@/features/access/admin-access";
import type { AdminHome } from "@/features/admin-home/admin-home-data";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, values?: Record<string, unknown>) =>
			values ? `${key} ${JSON.stringify(values)}` : key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({
		to,
		search,
		children,
		...rest
	}: {
		to: string;
		search?: { range: string };
		children: ReactNode;
		[key: string]: unknown;
	}) =>
		createElement(
			"a",
			{
				href: to + (search ? `?range=${search.range}` : ""),
				"aria-current": rest["aria-current"] as string | undefined,
			},
			children,
		),
}));

// The chart measures its container, which a static render never has.
vi.mock("@/features/dashboard/components/TrendChart", () => ({
	TrendChart: () => null,
}));

const { AdminHomePage } = await import("./AdminHomePage");

const NOW = new Date("2026-12-02T10:00:00.000Z");
const role = { id: "r1", name: "Reviewer" };
const reviewer: AdminAccess = {
	isSuperAdmin: false,
	roles: [role],
	permissions: ["drivers:read"],
};
const noRoles: AdminAccess = {
	isSuperAdmin: false,
	roles: [],
	permissions: [],
};

const both: AdminHome = {
	queues: [
		{ id: "advertisers", href: "/admin/advertisers", count: 3 },
		{ id: "drivers", href: "/admin/drivers", count: 7 },
	],
};

const render = (props: {
	access?: AdminAccess | null;
	data?: AdminHome;
	range?: "7d" | "30d" | "90d" | "12m";
}) =>
	renderToStaticMarkup(
		createElement(AdminHomePage, {
			access: props.access === undefined ? reviewer : props.access,
			range: props.range ?? "30d",
			data: props.data === undefined ? both : props.data,
			now: NOW,
		}),
	);

/** The markup of the stat card or panel with this title. */
function cardWith(html: string, title: string) {
	const at = html.indexOf(title);
	const from = Math.max(
		html.lastIndexOf('<div class="flex min-w-0', at),
		html.lastIndexOf("<section", at),
		html.lastIndexOf("<a ", at),
	);
	const ends = [
		html.indexOf('<div class="flex min-w-0', at),
		html.indexOf("<section", at),
		html.indexOf("<a ", at),
	].filter((i) => i > -1);
	return html.slice(from, Math.min(...ends, html.length));
}

describe("AdminHomePage", () => {
	it("links each pending count to its queue", () => {
		const html = render({});
		expect(html).toContain('href="/admin/advertisers"');
		expect(html).toContain('href="/admin/drivers"');
		expect(cardWith(html, "admin.home.queues.advertisers")).toContain(">3<");
		expect(cardWith(html, "admin.home.queues.drivers")).toContain(">7<");
	});

	it("shows only the queues it was given", () => {
		const html = render({ data: { queues: [both.queues[0]] } as AdminHome });
		expect(html).toContain('href="/admin/advertisers"');
		expect(html).not.toContain('href="/admin/drivers"');
	});

	it("does not badge the real queue counts", () => {
		const html = render({});
		for (const title of [
			"admin.home.queues.advertisers",
			"admin.home.queues.drivers",
		]) {
			expect(cardWith(html, title)).not.toContain("dashboard.sample.badge");
		}
	});

	it("badges every sample stat and names its backend issue", () => {
		const html = render({});
		for (const [title, issue] of [
			["admin.home.stats.campaignsLive", 79],
			["admin.home.stats.campaignsWaiting", 79],
			["admin.home.stats.screensOnline", 80],
			["admin.home.stats.advertisersApproved", 81],
			["admin.home.panels.signups", 81],
		] as const) {
			const card = cardWith(html, title);
			expect(card).toContain("dashboard.sample.badge");
			expect(card).toContain(`{&quot;issue&quot;:${issue}}`);
		}
	});

	it("says so when no queue is open to this Admin, keeping the sample cards", () => {
		const html = render({ data: { queues: [] } });
		expect(html).toContain("admin.home.noQueues");
		expect(html).toContain("dashboard.sample.badge");
	});

	it("shows a queue whose count could not load, with no number", () => {
		const html = render({
			data: {
				queues: [{ id: "drivers", href: "/admin/drivers", count: null }],
			},
		});
		expect(html).toContain('href="/admin/drivers"');
		expect(cardWith(html, "admin.home.queues.drivers")).toContain(
			"dashboard.unavailable",
		);
	});

	it("shows the no-access screen to an Admin with no Roles", () => {
		const html = render({ access: noRoles });
		expect(html).toContain("admin.noAccess.noRoles");
		expect(html).not.toContain("dashboard.sample.badge");
		expect(html).not.toContain("admin.home.queues");
	});

	it("marks the chosen range and links the others to the Admin home", () => {
		const html = render({ range: "90d" });
		expect(html).toContain('href="/admin?range=90d" aria-current="true"');
		expect(html).toContain('href="/admin?range=7d"');
	});

	it("does not use spend, reach or district wording", () => {
		expect(render({})).not.toMatch(/spent|spend|reach|district/i);
	});
});
