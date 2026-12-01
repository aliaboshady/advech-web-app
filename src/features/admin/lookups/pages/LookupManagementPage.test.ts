import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LookupEntry } from "../lookup-entry";
import { interestsLookup } from "../lookup-resources";

const list = vi.hoisted(() => ({
	entries: [] as unknown[],
	isLoading: false,
	error: undefined as unknown,
}));

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	useRouteContext: () => ({
		me: { access: { isSuperAdmin: true, roles: [], permissions: [] } },
	}),
}));

// Only the list request fetches on mount; the others sit idle.
vi.mock("@/hooks/useRequest", () => ({
	default: (_query: unknown, options?: { fetchOnMount?: boolean }) =>
		options?.fetchOnMount
			? {
					request: async () => undefined,
					data: { data: list.entries },
					isLoading: list.isLoading,
					error: list.error,
				}
			: { request: async () => undefined, isLoading: false },
}));

// The API client reads `window` on import.
vi.mock("@/api/apiClient", () => ({ default: {}, apiClient: {} }));

const { LookupManagementPage } = await import("./LookupManagementPage");

const music: LookupEntry = {
	code: "music",
	name: "Music",
	sortOrder: 1,
	isActive: true,
	createdAt: "2026-11-01T09:00:00.000Z",
	updatedAt: "2026-11-01T09:00:00.000Z",
};

describe("LookupManagementPage", () => {
	beforeEach(() => {
		list.entries = [music];
		list.isLoading = false;
		list.error = undefined;
	});

	it("offers Add entry once, in the page header, when there are entries", () => {
		const html = renderPage();
		expect(header(html)).toContain("admin.lookups.add");
		expect(count(html, "admin.lookups.add")).toBe(1);
	});

	it("moves Add entry into the empty state when there are none", () => {
		list.entries = [];
		const html = renderPage();
		expect(html).toContain("admin.lookups.empty");
		expect(header(html)).not.toContain("admin.lookups.add");
		expect(count(html, "admin.lookups.add")).toBe(1);
	});

	it("keeps Add entry in the header while the list is loading", () => {
		list.entries = [];
		list.isLoading = true;
		const html = renderPage();
		expect(header(html)).toContain("admin.lookups.add");
		expect(html).not.toContain("admin.lookups.emptyDescription");
	});

	it("keeps Add entry in the header when the list could not be loaded", () => {
		list.entries = [];
		list.error = new Error("Network down");
		const html = renderPage();
		expect(header(html)).toContain("admin.lookups.add");
		expect(html).toContain("Network down");
		expect(html).not.toContain("admin.lookups.emptyDescription");
	});
});

function renderPage(): string {
	return renderToStaticMarkup(
		createElement(LookupManagementPage, { resource: interestsLookup }),
	);
}

function header(html: string): string {
	return html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? "";
}

function count(html: string, text: string): number {
	return html.split(`>${text}<`).length - 1;
}
