import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Campaign, CampaignStatus } from "../types";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	useRouter: () => ({
		navigate: () => Promise.resolve(),
		invalidate: () => Promise.resolve(),
	}),
	Link: ({
		to,
		params,
		children,
		className,
	}: {
		to: string;
		params?: { id: string };
		children: ReactNode;
		className?: string;
	}) =>
		createElement(
			"a",
			{
				href: params?.id ? to.replace("$id", params.id) : to,
				className,
			},
			children,
		),
}));

vi.mock("@/i18n", () => ({
	default: { language: "en" },
}));

vi.mock("../api/confirm-creative", () => ({
	confirmCreative: () => Promise.resolve({}),
}));
vi.mock("../api/create-creative-upload-intent", () => ({
	createCreativeUploadIntent: () => Promise.resolve({}),
}));
vi.mock("../api/delete-creative", () => ({
	deleteCreative: () => Promise.resolve({}),
}));
vi.mock("../api/put-creative-file", () => ({
	putCreativeFile: () => Promise.resolve(),
}));

const uploadState = vi.hoisted(() => ({ isLoading: false }));

vi.mock("@/hooks/useRequest", () => ({
	default: () => ({
		request: () => Promise.resolve({}),
		isLoading: uploadState.isLoading,
	}),
}));

const { CampaignCreativePage } = await import("./CampaignCreativePage");

function campaignWith(status: CampaignStatus = "DRAFT"): Campaign {
	return {
		id: "camp-1",
		status,
		name: "Ramadan brand push",
		objective: { id: "awareness", name: "Awareness" },
		flight: { startDate: "2026-10-01", endDate: "2026-10-31" },
		budget: {
			total: { amount: "1000", currency: "EGP" },
			daily: null,
		},
		targeting: {
			timeZone: null,
			dayparting: null,
			age: { minAge: null, maxAge: null },
			interests: [],
			venueTypes: [],
			zones: [],
			buy: { carsCount: null, deliveryMode: null },
		},
		creatives: [
			{
				id: "creative-1",
				originalFilename: "hero.png",
				contentType: "image/png",
				sizeBytes: 1200,
				width: 1920,
				height: 1080,
				durationMs: null,
				previewUrl: "https://cdn.example/hero.png",
				confirmedAt: "2026-10-01T00:00:00.000Z",
			},
		],
		completeness: {
			steps: { details: true, targeting: true, creative: false },
			missing: ["creative"],
		},
		createdAt: "2026-10-01T00:00:00.000Z",
		updatedAt: "2026-10-01T00:00:00.000Z",
	};
}

function renderPage(campaign: Campaign): string {
	return renderToStaticMarkup(
		createElement(CampaignCreativePage, { id: campaign.id, campaign }),
	);
}

describe("CampaignCreativePage", () => {
	it("shows the Creative, its limits, and Back with Save and continue", () => {
		uploadState.isLoading = false;
		const html = renderPage(campaignWith("DRAFT"));
		expect(html).toContain("hero.png");
		expect(html).toContain("campaigns.creative.currentTitle");
		expect(html).toContain("campaigns.creative.hint");
		expect(html).toContain("campaigns.creative.back");
		expect(html).toContain("campaigns.creative.saveAndContinue");
		expect(html).not.toContain("campaigns.identity.readOnlyTitle");
		expect(html).not.toContain('aria-disabled="true"');
	});

	it("keeps the action bar when a Campaign is returned for changes", () => {
		uploadState.isLoading = false;
		const html = renderPage(campaignWith("NEEDS_CHANGES"));
		expect(html).toContain("campaigns.creative.saveAndContinue");
		expect(html).not.toContain("campaigns.identity.readOnlyTitle");
	});

	it("shows a read-only Campaign with the notice and no save action", () => {
		uploadState.isLoading = false;
		const html = renderPage(campaignWith("LIVE"));
		expect(html).toContain("campaigns.identity.readOnlyTitle");
		expect(html).toContain("campaigns.identity.readOnly");
		expect(html).toContain("hero.png");
		expect(html).toContain("campaigns.creative.hint");
		expect(html).not.toContain("campaigns.creative.saveAndContinue");
		expect(html).not.toContain("campaigns.creative.back");
		expect(html).toContain('aria-disabled="true"');
	});

	it("shows upload progress in the panel while the Creative is saving", () => {
		uploadState.isLoading = true;
		const html = renderPage(campaignWith("DRAFT"));
		expect(html).toContain("campaigns.creative.hint");
		expect(html).toContain("dropzone.uploading");
		expect(html).toContain('role="progressbar"');
	});

	it("offers an upload when the Campaign has no Creative", () => {
		uploadState.isLoading = false;
		const campaign = campaignWith("DRAFT");
		campaign.creatives = [];
		const html = renderPage(campaign);
		expect(html).toContain("campaigns.creative.uploadTitle");
		expect(html).toContain("campaigns.creative.hint");
		expect(html).not.toContain("campaigns.creative.currentTitle");
	});
});
