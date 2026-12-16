import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Campaign, CampaignStatus } from "../types";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: { code?: string }) =>
			options?.code ? `${key} ${options.code}` : key,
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

// A static render never sends the Submission.
vi.mock("@/hooks/useRequest", () => ({
	default: () => ({ request: () => Promise.resolve({}) }),
}));
vi.mock("../api/submit-campaign", () => ({
	submitCampaign: () => Promise.resolve({}),
}));
vi.mock("../api/withdraw-campaign", () => ({
	withdrawCampaign: () => Promise.resolve({}),
}));

const { CampaignReviewPage } = await import("./CampaignReviewPage");
const { CampaignStepLayout } = await import("../components/CampaignStepLayout");

function campaignWith(
	missing: string[],
	status: CampaignStatus = "DRAFT",
): Campaign {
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
			timeZone: { id: "Africa/Cairo", name: "Cairo" },
			dayparting: {
				days: [1, 2],
				startTime: "07:00",
				endTime: "10:00",
				schedulePresetCode: null,
				name: "School run",
			},
			age: { minAge: 18, maxAge: 35 },
			interests: [{ id: "food", name: "Food" }],
			venueTypes: [],
			zones: [
				{ id: "zone-1", name: "Downtown", role: "INCLUSION" },
				{ id: "zone-2", name: "Airport", role: "EXCLUSION" },
			],
			buy: { carsCount: 4, deliveryMode: "MOVING" },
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
			steps: { details: false, targeting: false, creative: true },
			missing,
		},
		createdAt: "2026-10-01T00:00:00.000Z",
		updatedAt: "2026-10-01T00:00:00.000Z",
	};
}

describe("CampaignReviewPage", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("renders missing requirements as links to the step that fixes them", () => {
		const html = renderPage(
			campaignWith(["flight", "inclusionZone", "notARequirement"]),
		);
		expect(html).toContain("Ramadan brand push");
		expect(html).toContain("2026-10-01 – 2026-10-31");
		expect(html).toContain("Downtown");
		expect(html).toContain("Airport");
		expect(html).toContain("hero.png");
		expect(html).toContain('href="/campaigns/camp-1/identity"');
		expect(html).toContain("campaigns.review.missing.flight");
		expect(html).toContain('href="/campaigns/camp-1/targeting"');
		expect(html).toContain("campaigns.review.missing.inclusionZone");
		expect(html).toContain("campaigns.review.missingUnknown notARequirement");
		expect(html).not.toContain('href="/campaigns/camp-1/notARequirement"');
	});

	it("shows each step's state, agreeing with the gaps list", () => {
		const html = renderPage(campaignWith(["inclusionZone"]));
		expect(
			[...html.matchAll(/data-state="([^"]+)"/g)].map((match) => match[1]),
		).toEqual(["done", "has-gaps", "done", "current"]);
		expect(html.match(/aria-current="step"/g)).toHaveLength(1);
		expect(html).toContain("campaigns.tabs.states.has-gaps");
	});

	it("enables Submit with no note for an editable Campaign with no gaps", () => {
		const html = renderPage(campaignWith([]));
		const button = submitButton(html);
		expect(button).not.toMatch(DISABLED);
		expect(button).not.toContain("aria-describedby");
		expect(html).not.toContain("campaigns.review.submitDisabled");
		expect(html).not.toContain("campaigns.review.missingTitle");
	});

	it("disables Submit and says gaps remain while Completeness lists any", () => {
		const html = renderPage(campaignWith(["flight"]));
		const button = submitButton(html);
		expect(button).toMatch(DISABLED);
		const noteId = describedBy(button);
		expect(noteText(html, noteId)).toBe(
			"campaigns.review.submitDisabled.hasGaps",
		);
	});

	it.each([
		["DRAFT", "submit"],
		["NEEDS_CHANGES", "submit"],
		["PENDING_REVIEW", "withdraw"],
		["APPROVED", null],
		["SCHEDULED", null],
		["LIVE", null],
		["COMPLETED", null],
		["REJECTED", null],
		["PAUSED", null],
		["ARCHIVED", null],
	] as const)("for a %s Campaign offers %s as its lifecycle button", (status, button) => {
		const html = renderPage(campaignWith([], status));
		expect(html.includes(SUBMIT_BUTTON_TEXT)).toBe(button === "submit");
		expect(html.includes(WITHDRAW_BUTTON_TEXT)).toBe(button === "withdraw");
	});

	it.each([
		"PENDING_REVIEW",
		"APPROVED",
		"LIVE",
		"ARCHIVED",
	] as const)("says why a %s Campaign cannot be submitted", (status) => {
		const html = renderPage(campaignWith([], status));
		expect(html).toContain("campaigns.review.submitDisabled.notEditable");
	});

	it("does not show the not-editable note for an editable Campaign", () => {
		for (const status of ["DRAFT", "NEEDS_CHANGES"] as const) {
			expect(renderPage(campaignWith([], status))).not.toContain(
				"campaigns.review.submitDisabled.notEditable",
			);
		}
	});

	it("no longer says Submission is unavailable", () => {
		for (const campaign of [
			campaignWith([]),
			campaignWith(["flight"]),
			campaignWith([], "LIVE"),
		]) {
			expect(renderPage(campaign)).not.toContain(
				"campaigns.review.submitUnavailable",
			);
		}
	});
});

const DISABLED = /\sdisabled=""/;
const SUBMIT_BUTTON_TEXT = ">campaigns.review.submit</button>";
const WITHDRAW_BUTTON_TEXT = ">campaigns.review.withdraw</button>";

/** The Review step inside the frame the `$id` route renders around it. */
function renderPage(campaign: Campaign): string {
	return renderToStaticMarkup(
		createElement(CampaignStepLayout, {
			campaign,
			step: "review",
			children: createElement(CampaignReviewPage, {
				id: campaign.id,
				campaign,
			}),
		}),
	);
}

function submitButton(html: string): string {
	const match = html.match(/<button[^>]*>campaigns\.review\.submit<\/button>/);
	if (!match) {
		throw new Error("No Submit button rendered");
	}
	return match[0];
}

function describedBy(button: string): string {
	const match = button.match(/aria-describedby="([^"]+)"/);
	if (!match) {
		throw new Error("Submit is not linked to a note");
	}
	return match[1];
}

function noteText(html: string, id: string): string | undefined {
	return html.match(new RegExp(`id="${id}"[^>]*>([^<]*)<`))?.[1];
}
