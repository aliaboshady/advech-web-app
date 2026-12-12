import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({
		to,
		search,
		children,
	}: {
		to: string;
		search?: Record<string, unknown>;
		children: ReactNode;
	}) => {
		const query = search
			? new URLSearchParams(
					Object.entries(search).map(([key, value]) => [key, String(value)]),
				).toString()
			: "";
		return createElement(
			"a",
			{ href: query ? `${to}?${query}` : to },
			children,
		);
	},
}));

const { default: Breadcrumb } = await import("./Breadcrumb");

describe("Breadcrumb", () => {
	it("keeps a list's last search on the way back", () => {
		const html = renderToStaticMarkup(
			createElement(Breadcrumb, {
				breadcrumbs: [
					{
						label: "Campaigns",
						link: "/campaigns",
						search: { page: 3, q: "eid" },
					},
					{ label: "Identity" },
				],
			}),
		);
		expect(html).toContain('href="/campaigns?page=3&amp;q=eid"');
	});

	it("opens a clean list when there is no saved search", () => {
		const html = renderToStaticMarkup(
			createElement(Breadcrumb, {
				breadcrumbs: [{ label: "Zones", link: "/zones" }, { label: "Zone 2" }],
			}),
		);
		expect(html).toContain('href="/zones"');
		expect(html).not.toContain("?");
	});
});
