import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DriverSummary } from "../driver-summary";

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
vi.mock("../use-driver-queue", () => ({
	useDriverQueue: () => ({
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
		sortBy: "updatedAt",
		sortType: "asc",
		setPage: () => {},
		setLimit: () => {},
		setSearch: () => {},
		setSortBy: () => {},
		setSortType: () => {},
		setStatus: () => {},
	}),
}));

const { DriverQueuePage } = await import("./DriverQueuePage");

const mona: DriverSummary = {
	id: "drv-1",
	status: "PENDING_REVIEW",
	firstName: "Mona",
	lastName: "Adel",
	phone: "+201000000000",
	governorate: "Giza",
	city: "Dokki",
	createdAt: "2026-11-01T09:00:00.000Z",
	updatedAt: "2026-11-20T09:00:00.000Z",
};

const render = () => renderToStaticMarkup(createElement(DriverQueuePage));

describe("DriverQueuePage", () => {
	beforeEach(() => {
		queue.rows = [mona];
		queue.isLoading = false;
		queue.status = "PENDING_REVIEW";
		queue.debouncedSearch = "";
	});

	it("names each filter", () => {
		const html = render();
		expect(html).toContain("admin.drivers.filters.search");
		expect(html).toContain("admin.drivers.filters.status");
	});

	it("links each Driver to its page, with its status badge", () => {
		const html = render();
		expect(html).toContain('href="/admin/drivers/drv-1"');
		expect(html).toMatch(/data-status="PENDING_REVIEW"/);
	});

	it("says there are no Drivers yet when the whole list is empty", () => {
		queue.rows = [];
		queue.status = "ALL";
		const html = render();
		expect(html).toContain("admin.drivers.empty.title");
		expect(html).not.toContain("admin.drivers.noMatch.title");
	});

	it("says nothing matches when a status or search finds no Drivers", () => {
		queue.rows = [];
		expect(render()).toContain("admin.drivers.noMatch.title");
		queue.status = "ALL";
		queue.debouncedSearch = "mona";
		expect(render()).toContain("admin.drivers.noMatch.title");
	});

	it("claims nothing while the queue is loading", () => {
		queue.rows = undefined;
		queue.isLoading = true;
		const html = render();
		expect(html).not.toContain("admin.drivers.empty.title");
		expect(html).not.toContain("admin.drivers.noMatch.title");
	});
});
