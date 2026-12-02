import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { AdvertiserDashboard } from "../advertiser-dashboard-data";
import type { RangePreset } from "../date-range";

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
		params,
		search,
		children,
		...rest
	}: {
		to: string;
		params?: { id: string };
		search?: { range: string };
		children: ReactNode;
		[key: string]: unknown;
	}) =>
		createElement(
			"a",
			{
				href:
					(params ? to.replace("$id", params.id) : to) +
					(search ? `?range=${search.range}` : ""),
				"aria-current": rest["aria-current"] as string | undefined,
			},
			children,
		),
}));

// The chart measures its container, which a static render never has.
vi.mock("../components/ImpressionsTrendChart", () => ({
	ImpressionsTrendChart: () => null,
}));

const { DashboardPage } = await import("./DashboardPage");

const NOW = new Date("2026-12-02T10:00:00.000Z");

const data: AdvertiserDashboard = {
	liveCampaigns: 8,
	zones: 12,
	recent: [
		{
			id: "c1",
			name: "Ramadan evenings",
			status: "LIVE",
			budget: {
				total: { amount: "85000", currency: "EGP" },
				daily: { amount: "3000", currency: "EGP" },
			},
		},
	],
	needsAction: [
		{
			id: "c2",
			name: "Summer sale",
			status: "NEEDS_CHANGES",
			reason: { kind: "needsChanges" },
			step: "review",
		},
		{
			id: "c3",
			name: "Back to school",
			status: "DRAFT",
			reason: { kind: "gaps", steps: ["targeting", "creative"] },
			step: "targeting",
		},
	],
};

const render = (props: {
	range?: RangePreset;
	data?: AdvertiserDashboard | null;
}) =>
	renderToStaticMarkup(
		createElement(DashboardPage, {
			range: props.range ?? "30d",
			data: props.data === undefined ? data : props.data,
			now: NOW,
		}),
	);

/** The markup of the stat card or panel with this title. */
function cardWith(html: string, title: string) {
	const start = html.lastIndexOf("<", html.indexOf(title));
	const section = html.lastIndexOf(
		'<div class="flex min-w-0',
		html.indexOf(title),
	);
	const panel = html.lastIndexOf("<section", html.indexOf(title));
	const from = Math.max(section, panel, 0) || start;
	const next = html.indexOf('<div class="flex min-w-0', html.indexOf(title));
	const nextPanel = html.indexOf("<section", html.indexOf(title));
	const to = Math.min(...[next, nextPanel].filter((i) => i > -1), html.length);
	return html.slice(from, to);
}

describe("DashboardPage", () => {
	it("badges the Impressions stats as sample data and names their backend issue", () => {
		const html = render({});
		for (const [title, issue] of [
			["dashboard.stats.totalImpressions", 77],
			["dashboard.panels.impressionsTrend", 77],
			["dashboard.panels.impressionsByZone", 78],
		] as const) {
			const card = cardWith(html, title);
			expect(card).toContain("dashboard.sample.badge");
			expect(card).toContain(`{&quot;issue&quot;:${issue}}`);
		}
	});

	it("does not badge the real stats", () => {
		const html = render({});
		for (const title of [
			"dashboard.stats.liveCampaigns",
			"dashboard.stats.needsAction",
			"dashboard.stats.zones",
			"dashboard.panels.recentCampaigns",
		]) {
			expect(cardWith(html, title)).not.toContain("dashboard.sample.badge");
		}
	});

	it("shows the real counts", () => {
		const live = cardWith(render({}), "dashboard.stats.liveCampaigns");
		expect(live).toContain(">8<");
		expect(cardWith(render({}), "dashboard.stats.zones")).toContain(">12<");
		expect(cardWith(render({}), "dashboard.stats.needsAction")).toContain(
			">2<",
		);
	});

	it("shows recent Campaigns with their Budget, not spend", () => {
		const html = render({});
		expect(html).toContain("Ramadan evenings");
		expect(html).toContain("dashboard.budget.totalAndDaily");
		expect(html).not.toMatch(/spent|spend|reach|district/i);
	});

	it("links each Campaign needing action to the page that fixes it", () => {
		const html = render({});
		expect(html).toContain('href="/campaigns/c2/review"');
		expect(html).toContain('href="/campaigns/c3/targeting"');
	});

	it("marks the chosen range and links the others", () => {
		const html = render({ range: "90d" });
		expect(html).toContain('href="/?range=90d" aria-current="true"');
		expect(html).toContain('href="/?range=7d"');
		expect(html).not.toContain('href="/?range=7d" aria-current');
	});

	it("shows a load error in place of the lists, keeping the sample cards", () => {
		const html = render({ data: null });
		expect(html).toContain("dashboard.loadError");
		expect(html).toContain("dashboard.sample.badge");
	});
});
