import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("@tanstack/react-router", () => ({
	Link: ({ children }: { children: ReactNode }) =>
		createElement("a", null, children),
}));
vi.mock("../components/Forms/IdentityForm", () => ({
	IdentityForm: () => null,
}));

const { NewCampaignPage } = await import("./NewCampaignsPage");

describe("NewCampaignPage", () => {
	it("shows Identity as current and the later steps as locked", () => {
		const html = renderToStaticMarkup(
			createElement(NewCampaignPage, { objectives: [], currencies: [] }),
		);
		expect(
			[...html.matchAll(/data-state="([^"]+)"/g)].map((match) => match[1]),
		).toEqual(["current", "locked", "locked", "locked"]);
		expect(html.match(/aria-current="step"/g)).toHaveLength(1);
	});
});
