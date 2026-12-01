import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdvertiserSummary } from "../advertiser-summary";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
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
			{ href: params ? to.replace("$id", params.id) : to },
			children,
		),
}));

// A static render never runs the request, so the queue is handed in.
const queue = vi.hoisted(() => ({
	rows: [] as unknown[] | undefined,
	isLoading: false,
	status: "PENDING_REVIEW",
	debouncedSearch: "",
}));
vi.mock("../use-advertiser-queue", () => ({
	useAdvertiserQueue: () => ({
		data: queue.rows && {
			success: true,
			data: queue.rows,
			meta: { page: 1, limit: 10, total: queue.rows.length, totalPages: 1 },
		},
		isLoading: queue.isLoading,
		error: undefined,
		status: queue.status,
		debouncedSearch: queue.debouncedSearch,
		search: queue.debouncedSearch,
		page: 1,
		limit: 10,
		sortBy: "createdAt",
		sortType: "desc",
		setPage: () => {},
		setLimit: () => {},
		setSearch: () => {},
		setSortBy: () => {},
		setSortType: () => {},
		setStatus: () => {},
	}),
}));

const { AdvertiserQueuePage } = await import("./AdvertiserQueuePage");

const nileFoods: AdvertiserSummary = {
	id: "adv-1",
	status: "PENDING_REVIEW",
	companyName: "Nile Foods",
	country: "Egypt",
	city: "Cairo",
	ownerEmail: "owner@nile.example",
	reviewReason: null,
	createdAt: "2026-11-01T09:00:00.000Z",
};

const render = () => renderToStaticMarkup(createElement(AdvertiserQueuePage));

describe("AdvertiserQueuePage", () => {
	beforeEach(() => {
		queue.rows = [nileFoods];
		queue.isLoading = false;
		queue.status = "PENDING_REVIEW";
		queue.debouncedSearch = "";
	});

	it("names each filter", () => {
		const html = render();
		expect(html).toContain("admin.advertisers.filters.search");
		expect(html).toContain("admin.advertisers.filters.status");
	});

	it("links each Advertiser to its page, with its status badge", () => {
		const html = render();
		expect(html).toContain('href="/admin/advertisers/adv-1"');
		expect(html).toMatch(/data-status="PENDING_REVIEW"/);
	});

	it("says there are no Advertisers yet when the whole list is empty", () => {
		queue.rows = [];
		queue.status = "ALL";
		const html = render();
		expect(html).toContain("admin.advertisers.empty.title");
		expect(html).not.toContain("admin.advertisers.noMatch.title");
	});

	it("says nothing matches when a status or search finds no Advertisers", () => {
		queue.rows = [];
		expect(render()).toContain("admin.advertisers.noMatch.title");
		queue.status = "ALL";
		queue.debouncedSearch = "nile";
		expect(render()).toContain("admin.advertisers.noMatch.title");
	});

	it("claims nothing while the queue is loading", () => {
		queue.rows = undefined;
		queue.isLoading = true;
		const html = render();
		expect(html).not.toContain("admin.advertisers.empty.title");
		expect(html).not.toContain("admin.advertisers.noMatch.title");
	});
});
