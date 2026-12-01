import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BackendResponse } from "@/types";
import type { Campaign } from "../types";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	useRouter: () => ({ navigate: () => Promise.resolve() }),
	Link: ({ to, children }: { to: string; children: ReactNode }) =>
		createElement("a", { href: to }, children),
}));

// A static render never runs the request, so the page of results is handed in.
const list = vi.hoisted(() => ({
	data: undefined as unknown,
	isLoading: false,
	debouncedSearch: "",
}));
vi.mock("@/hooks/useGetPaginated", () => ({
	useGetPaginated: () => ({
		...list,
		page: 1,
		limit: 10,
		search: list.debouncedSearch,
		sortBy: "createdAt",
		sortType: "desc",
		setPage: () => {},
		setLimit: () => {},
		setSearch: () => {},
		setSortBy: () => {},
		setSortType: () => {},
		refetch: () => Promise.resolve(),
	}),
}));

vi.mock("../use-campaign-list-moves", () => ({
	useCampaignListMoves: () => [],
}));
vi.mock("../api/list-campaigns", () => ({
	listCampaigns: () => Promise.resolve({}),
}));

const { CampaignsPage } = await import("./CampaignsPage");

const ramadanPush = {
	id: "camp-1",
	status: "NEEDS_CHANGES",
	name: "Ramadan brand push",
	objective: { id: "awareness", name: "Awareness" },
	flight: { startDate: "2026-10-01", endDate: "2026-10-31" },
	budget: { total: { amount: "1000", currency: "EGP" }, daily: null },
} as Campaign;

function pageOf(campaigns: Campaign[]): BackendResponse<Campaign[]> {
	return {
		data: campaigns,
		meta: { page: 1, limit: 10, total: campaigns.length, totalPages: 1 },
	} as BackendResponse<Campaign[]>;
}

const render = () => renderToStaticMarkup(createElement(CampaignsPage));

const createButtons = (html: string) =>
	html.match(/campaigns\.list\.create</g) ?? [];

describe("CampaignsPage", () => {
	beforeEach(() => {
		list.data = pageOf([ramadanPush]);
		list.isLoading = false;
		list.debouncedSearch = "";
	});

	it("labels the date filter instead of showing a raw key", () => {
		const html = render();
		expect(html).toContain("campaigns.list.anyDates");
		expect(html).not.toContain("PICK_A_DATE");
	});

	it("names each filter", () => {
		const html = render();
		expect(html).toContain("campaigns.list.filters.search");
		expect(html).toContain("campaigns.list.filters.flight");
		expect(html).toContain("campaigns.list.filters.status");
	});

	it("shows a Campaign with its status badge", () => {
		const html = render();
		expect(html).toContain("Ramadan brand push");
		expect(html).toMatch(/data-status="NEEDS_CHANGES"/);
		expect(html).toContain("campaigns.statuses.NEEDS_CHANGES");
		expect(createButtons(html)).toHaveLength(1);
	});

	it("offers to create the first Campaign when there are none", () => {
		list.data = pageOf([]);
		const html = render();
		expect(html).toContain("campaigns.list.empty.title");
		expect(html).toContain("campaigns.list.empty.description");
		// The empty state's action is the only one, so there is one primary action.
		expect(createButtons(html)).toHaveLength(1);
	});

	it("says nothing matches when a search finds no Campaigns", () => {
		list.data = pageOf([]);
		list.debouncedSearch = "eid";
		const html = render();
		expect(html).toContain("campaigns.list.noMatch.title");
		expect(html).not.toContain("campaigns.list.empty.title");
	});

	it("does not claim there are no Campaigns past the end of the results", () => {
		list.data = {
			data: [],
			meta: { page: 2, limit: 10, total: 10, totalPages: 1 },
		};
		const html = render();
		expect(html).not.toContain("campaigns.list.empty.title");
		expect(html).not.toContain("campaigns.list.noMatch.title");
		expect(createButtons(html)).toHaveLength(1);
	});

	it("keeps the create button while an empty result is being replaced", () => {
		list.data = pageOf([]);
		list.isLoading = true;
		const html = render();
		expect(html).not.toContain("campaigns.list.empty.title");
		expect(createButtons(html)).toHaveLength(1);
	});

	it("does not claim there are no Campaigns before the list has loaded", () => {
		list.data = undefined;
		const html = render();
		expect(html).not.toContain("campaigns.list.empty.title");
	});
});
