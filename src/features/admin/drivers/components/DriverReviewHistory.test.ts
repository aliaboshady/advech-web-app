import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DocumentDisplayName } from "../driver-review-rules";
import type { DriverReview } from "../review-history";
import type { ReviewHistory } from "../use-review-history";

const mockI18n = vi.hoisted(() => ({ language: "en" }));
vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, values?: { name?: string }) =>
			values?.name ? `${key}:${values.name}` : key,
		i18n: { language: mockI18n.language, dir: () => "ltr" },
	}),
}));

// A static render never runs the request, so the history is handed in.
const history = vi.hoisted(() => ({ value: null as unknown }));
vi.mock("../use-review-history", () => ({
	useReviewHistory: () => history.value,
}));

const { DriverReviewHistory } = await import("./DriverReviewHistory");

const loaded: ReviewHistory = {
	reviews: [],
	meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
	isLoading: false,
	error: null,
	page: 1,
	setPage: () => {},
	retry: () => {},
};

const newest: DriverReview = {
	id: "rev-2",
	submittedAt: "2026-11-03T10:00:00.000Z",
	submittedBy: { id: "adm-1", name: "Nour Hassan" },
	decisions: [
		{
			documentTypeKey: "VEHICLE_LICENSE",
			decision: "REJECTED",
			reasons: [
				{
					key: "image-blurry",
					labelAr: "الصورة غير واضحة",
					labelEn: "Image is blurry",
				},
			],
			note: "Retake in daylight",
		},
		{
			documentTypeKey: "PARKING_PERMIT",
			decision: "APPROVED",
			reasons: [],
			note: null,
		},
	],
};

const oldest: DriverReview = {
	id: "rev-1",
	submittedAt: "2026-11-02T10:00:00.000Z",
	submittedBy: { id: "adm-2", name: null },
	decisions: [],
};

const names = new Map<string, DocumentDisplayName>([
	["PARKING_PERMIT", { name: "Parking permit" }],
]);

const render = () =>
	renderToStaticMarkup(
		createElement(DriverReviewHistory, {
			driverId: "drv-1",
			documentNames: names,
		}),
	);

const showing = (change: Partial<ReviewHistory>) => {
	history.value = { ...loaded, ...change };
	return render();
};

describe("DriverReviewHistory", () => {
	beforeEach(() => {
		mockI18n.language = "en";
	});

	it("lists Reviews in the order given, each with its submitter and time", () => {
		const html = showing({ reviews: [newest, oldest] });
		expect(html).toContain("admin.drivers.history.submittedBy:Nour Hassan");
		expect(html).toContain("admin.drivers.history.unknownAdmin");
		expect(html.indexOf(newest.submittedAt)).toBeGreaterThan(-1);
		expect(html.indexOf(newest.submittedAt)).toBeLessThan(
			html.indexOf(oldest.submittedAt),
		);
	});

	it("shows each decision's Document, outcome, reasons and note", () => {
		const html = showing({ reviews: [newest] });
		expect(html).toContain("admin.drivers.documents.names.VEHICLE_LICENSE");
		expect(html).toContain("Parking permit");
		expect(html).toContain('data-status="REJECTED"');
		expect(html).toContain('data-status="APPROVED"');
		expect(html).toMatch(/<li[^>]*>Image is blurry<\/li>/);
		expect(html).toContain("Retake in daylight");
	});

	it("shows the reasons in Arabic on an Arabic dashboard", () => {
		mockI18n.language = "ar";
		const html = showing({ reviews: [newest] });
		expect(html).toContain("الصورة غير واضحة");
		expect(html).not.toContain("Image is blurry");
	});

	it("names a Document that left the checklist by its key", () => {
		const gone = {
			...newest,
			decisions: [{ ...newest.decisions[1], documentTypeKey: "OLD_PAPER" }],
		};
		expect(showing({ reviews: [gone] })).toContain("OLD_PAPER");
	});

	it("says it is loading", () => {
		const html = showing({ isLoading: true, meta: null });
		expect(html).toContain("admin.drivers.history.loading");
		expect(html).not.toContain("admin.drivers.history.emptyTitle");
	});

	it("says when no Review has been submitted", () => {
		expect(showing({})).toContain("admin.drivers.history.emptyTitle");
	});

	it("says when loading failed and offers to try again", () => {
		const html = showing({ error: new Error("boom"), meta: null });
		expect(html).toContain('role="alert"');
		expect(html).toContain("admin.drivers.history.loadError");
		expect(html).toContain("admin.drivers.history.retry</button>");
		expect(html).not.toContain("admin.drivers.history.emptyTitle");
	});

	it("pages only when there is more than one page", () => {
		const one = showing({ reviews: [newest] });
		expect(one).not.toContain("common.of");
		const two = showing({
			reviews: [newest],
			meta: { page: 1, limit: 10, total: 11, totalPages: 2 },
		});
		expect(two).toContain("common.of");
	});
});
