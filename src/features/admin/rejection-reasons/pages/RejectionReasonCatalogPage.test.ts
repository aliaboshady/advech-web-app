import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CatalogRejectionReason } from "../types";

const list = vi.hoisted(() => ({
	reasons: [] as unknown[],
	isLoading: false,
	error: undefined as unknown,
}));

const admin = vi.hoisted(() => ({
	access: {
		isSuperAdmin: true,
		roles: [] as { id: string; name: string }[],
		permissions: [] as string[],
	},
}));

const mockI18n = vi.hoisted(() => ({ language: "en" }));

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: mockI18n.language, dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	useRouteContext: () => ({
		me: { access: admin.access },
	}),
}));

vi.mock("@/hooks/useRequest", () => ({
	default: (_query: unknown, options?: { fetchOnMount?: boolean }) =>
		options?.fetchOnMount
			? {
					request: async () => undefined,
					data: { data: list.reasons },
					isLoading: list.isLoading,
					error: list.error,
				}
			: { request: async () => undefined, isLoading: false },
}));

vi.mock("@/api/apiClient", () => ({ default: {}, apiClient: {} }));

const { RejectionReasonCatalogPage } = await import(
	"./RejectionReasonCatalogPage"
);

const blurry: CatalogRejectionReason = {
	key: "image-unreadable",
	labelAr: "الصورة غير واضحة",
	labelEn: "The image is blurry",
	documentTypeKeys: ["NATIONAL_ID_FRONT"],
	active: true,
};

const expired: CatalogRejectionReason = {
	key: "document-expired",
	labelAr: "المستند منتهي الصلاحية",
	labelEn: "The document has expired",
	documentTypeKeys: [],
	active: false,
};

describe("RejectionReasonCatalogPage", () => {
	beforeEach(() => {
		list.reasons = [blurry, expired];
		list.isLoading = false;
		list.error = undefined;
		mockI18n.language = "en";
		admin.access = { isSuperAdmin: true, roles: [], permissions: [] };
	});

	it("lists active and retired reasons with their keys", () => {
		const html = renderPage();
		expect(html).toContain("image-unreadable");
		expect(html).toContain("document-expired");
		expect(html).toContain("admin.rejectionReasons.active");
		expect(html).toContain("admin.rejectionReasons.retired");
	});

	it("shows each reason's label in the dashboard language", () => {
		expect(renderPage()).toContain("The image is blurry");
		expect(renderPage()).not.toContain("الصورة غير واضحة");
		mockI18n.language = "ar";
		expect(renderPage()).toContain("الصورة غير واضحة");
		expect(renderPage()).not.toContain("The image is blurry");
	});

	it("says a reason with no document types applies to all of them", () => {
		expect(renderPage()).toContain("admin.rejectionReasons.allDocumentTypes");
		expect(renderPage()).toContain(
			"admin.drivers.documents.names.NATIONAL_ID_FRONT",
		);
	});

	it("offers retire, restore and edit, and no delete", () => {
		const html = renderPage();
		expect(html).toContain("admin.rejectionReasons.retire");
		expect(html).toContain("admin.rejectionReasons.restore");
		expect(html).toContain("common.edit");
		expect(html).not.toContain("common.delete");
	});

	it("offers Add reason once, in the page header, when there are reasons", () => {
		const html = renderPage();
		expect(header(html)).toContain("admin.rejectionReasons.add");
		expect(count(html, "admin.rejectionReasons.add")).toBe(1);
	});

	it("moves Add reason into the empty state when there are none", () => {
		list.reasons = [];
		const html = renderPage();
		expect(html).toContain("admin.rejectionReasons.empty");
		expect(header(html)).not.toContain("admin.rejectionReasons.add");
		expect(count(html, "admin.rejectionReasons.add")).toBe(1);
	});

	it("keeps Add reason in the header while the list is loading", () => {
		list.reasons = [];
		list.isLoading = true;
		const html = renderPage();
		expect(header(html)).toContain("admin.rejectionReasons.add");
		expect(html).not.toContain("admin.rejectionReasons.emptyDescription");
	});

	it("keeps Add reason in the header when the list could not be loaded", () => {
		list.reasons = [];
		list.error = new Error("Network down");
		const html = renderPage();
		expect(header(html)).toContain("admin.rejectionReasons.add");
		expect(html).toContain("Network down");
		expect(html).not.toContain("admin.rejectionReasons.emptyDescription");
	});

	it("hides the catalog from an Admin without rejection-reasons:manage", () => {
		admin.access = {
			isSuperAdmin: false,
			roles: [{ id: "role-documents", name: "Documents" }],
			permissions: ["documents:review", "drivers:read"],
		};
		const html = renderPage();
		expect(html).toContain("admin.noAccess.permissionDenied");
		expect(html).not.toContain("admin.rejectionReasons.add");
		expect(html).not.toContain("image-unreadable");
	});
});

function renderPage(): string {
	return renderToStaticMarkup(createElement(RejectionReasonCatalogPage));
}

function header(html: string): string {
	return html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? "";
}

function count(html: string, text: string): number {
	return html.split(`>${text}<`).length - 1;
}
