import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { LookupItem } from "@/features/lookups/types";
import type { Objective } from "@/features/Objectives/types";
import type { Campaign, CampaignStatus } from "../types";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	useRouter: () => ({ navigate: () => Promise.resolve() }),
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

vi.mock("@/hooks/useRequest", () => ({
	default: () => ({
		request: () => Promise.resolve({}),
		isLoading: false,
	}),
}));
vi.mock("../api/create-campaign", () => ({
	createCampaign: () => Promise.resolve({}),
}));
vi.mock("../api/edit-campaign", () => ({
	editCampaign: () => Promise.resolve({}),
}));

const { CampaignIdentityPage } = await import("./CampaignIdentityPage");

const OBJECTIVES: Objective[] = [
	{
		id: "awareness",
		name: "Awareness",
		description: "Get the Campaign seen",
	},
	{ id: "traffic", name: "Traffic", description: "Send people to a place" },
];

const CURRENCIES: LookupItem[] = [
	{ id: "EGP", name: "EGP" },
	{ id: "USD", name: "USD" },
];

describe("CampaignIdentityPage", () => {
	it("shows the Identity fields and a Back / Save and continue bar", () => {
		const html = renderPage(campaignWith("DRAFT"));
		expect(html).toContain("campaigns.identity.sections.details");
		expect(html).toContain("campaigns.identity.flight");
		expect(html).toContain("campaigns.identity.sections.budget");
		expect(html).toContain("campaigns.identity.name");
		expect(html).toContain("campaigns.identity.objective");
		expect(html).toContain("campaigns.identity.flightDates");
		expect(html).toContain("campaigns.identity.totalBudget");
		expect(html).toContain("campaigns.identity.dailyBudget");
		expect(html).toContain("campaigns.identity.currency");
		expect(html).toContain('value="Ramadan brand push"');
		expect(buttonText(html, "Awareness")).toContain('aria-pressed="true"');
		expect(buttonText(html, "Traffic")).toContain('aria-pressed="false"');
		expect(html).toContain("Get the Campaign seen");
		expect(html).toContain("campaigns.identity.back");
		expect(html).toContain("campaigns.identity.saveAndContinue");
		expect(html).not.toContain("campaigns.identity.readOnlyTitle");
	});

	it("shows a read-only Campaign disabled, with the notice and no action bar", () => {
		const html = renderPage(campaignWith("PENDING_REVIEW"));
		expect(html).toContain("campaigns.identity.readOnlyTitle");
		expect(html).toContain("campaigns.identity.readOnly");
		expect(html).toContain("campaigns.identity.sections.details");
		expect(html).toContain("campaigns.identity.flight");
		expect(html).toContain("campaigns.identity.sections.budget");
		expect(html).toContain("Awareness");
		expect(html).toContain("Traffic");
		expect(namedControl(html, "name")).toContain("disabled");
		expect(buttonText(html, "Awareness")).toContain("disabled");
		expect(html).not.toContain("campaigns.identity.back");
		expect(html).not.toContain("campaigns.identity.saveAndContinue");
	});
});

function renderPage(campaign: Campaign): string {
	return renderToStaticMarkup(
		createElement(CampaignIdentityPage, {
			id: campaign.id,
			objectives: OBJECTIVES,
			currencies: CURRENCIES,
			campaign,
		}),
	);
}

function campaignWith(status: CampaignStatus): Campaign {
	return {
		id: "camp-1",
		status,
		name: "Ramadan brand push",
		objective: { id: "awareness", name: "Awareness" },
		flight: { startDate: "2026-10-01", endDate: "2026-10-31" },
		budget: {
			total: { amount: "1000", currency: "EGP" },
			daily: { amount: "50", currency: "EGP" },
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
		creatives: [],
		completeness: {
			steps: { details: true, targeting: false, creative: false },
			missing: [],
		},
		createdAt: "2026-10-01T00:00:00.000Z",
		updatedAt: "2026-10-01T00:00:00.000Z",
	};
}

function buttonText(html: string, label: string): string {
	const match = html.match(
		new RegExp(`<button\\b[^>]*>[\\s\\S]*?${label}[\\s\\S]*?</button>`),
	);
	if (!match) {
		throw new Error(`No button containing ${label}`);
	}
	return match[0];
}

function namedControl(html: string, name: string): string {
	const match = html.match(
		new RegExp(`<(?:input|button)\\b[^>]*name="${name}"[^>]*>`),
	);
	if (!match) {
		throw new Error(`No control named ${name}`);
	}
	return match[0];
}
