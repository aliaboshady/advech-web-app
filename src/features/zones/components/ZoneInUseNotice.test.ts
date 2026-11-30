import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { BlockingCampaign } from "../zone-delete";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: { name?: string }) =>
			options?.name ? `${key} ${options.name}` : key,
		i18n: { language: "en" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({
		to,
		params,
		children,
	}: {
		to: string;
		params?: { id: string };
		children: ReactNode;
	}) =>
		createElement(
			"a",
			{ href: params?.id ? to.replace("$id", params.id) : to },
			children,
		),
}));

const { ZoneInUseNotice } = await import("./ZoneInUseNotice");

const render = (campaigns: BlockingCampaign[], currentCampaignId?: string) =>
	renderToStaticMarkup(
		createElement(ZoneInUseNotice, { campaigns, currentCampaignId }),
	);

describe("ZoneInUseNotice", () => {
	it("links each blocking Campaign to its Targeting step", () => {
		const html = render([
			{ id: "campaign-1", name: "Ramadan push" },
			{ id: "campaign-2", name: "Summer sale" },
		]);
		expect(html).toContain(
			'<a href="/campaigns/campaign-1/targeting">Ramadan push</a>',
		);
		expect(html).toContain(
			'<a href="/campaigns/campaign-2/targeting">Summer sale</a>',
		);
	});

	it("explains that unlinking the Zone or archiving the Campaign releases it", () => {
		const html = render([{ id: "campaign-1", name: "Ramadan push" }]);
		expect(html).toContain("zones.delete.inUse.description");
	});

	it("links a Campaign it couldn't name under a generic label", () => {
		const html = render([{ id: "campaign-1", name: null }]);
		expect(html).toContain(
			'<a href="/campaigns/campaign-1/targeting">zones.delete.inUse.unnamedCampaign</a>',
		);
	});

	it("asks to unlink the Zone here, not to follow a link, for the Campaign currently open", () => {
		const html = render(
			[
				{ id: "campaign-1", name: "Ramadan push" },
				{ id: "campaign-2", name: "Summer sale" },
			],
			"campaign-1",
		);
		expect(html).not.toContain('href="/campaigns/campaign-1/targeting"');
		expect(html).toContain("Ramadan push");
		expect(html).toContain("zones.delete.inUse.thisCampaign");
		expect(html).toContain(
			'<a href="/campaigns/campaign-2/targeting">Summer sale</a>',
		);
	});
});
