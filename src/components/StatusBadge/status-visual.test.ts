import { describe, expect, it } from "vitest";
import { ADMIN_STATES } from "@/features/admin/admins/admin-summary";
import { ADVERTISER_STATUSES } from "@/features/admin/advertisers/advertiser-summary";
import { DOCUMENT_DISPLAY_STATUSES } from "@/features/admin/drivers/driver-detail";
import { DRIVER_STATUSES } from "@/features/admin/drivers/driver-summary";
import { CAMPAIGN_STATUSES } from "@/features/campaigns/types";
import ar from "@/i18n/locales/ar.json";
import en from "@/i18n/locales/en.json";
import { statusVisual } from "./status-visual";

function lookup(messages: unknown, key: string): unknown {
	return key
		.split(".")
		.reduce<unknown>(
			(node, part) => (node as Record<string, unknown> | undefined)?.[part],
			messages,
		);
}

describe("statusVisual", () => {
	it("maps Advertiser statuses to the agreed token and tone", () => {
		const expected = {
			REGISTERED: ["neutral", "soft"],
			IN_PROGRESS: ["warning", "soft"],
			PENDING_REVIEW: ["info", "soft"],
			NEEDS_CHANGES: ["warning", "soft"],
			APPROVED: ["success", "soft"],
			REJECTED: ["destructive", "filled"],
			SUSPENDED: ["destructive", "soft"],
		} as const;
		for (const status of ADVERTISER_STATUSES) {
			const { token, tone } = statusVisual("advertiser", status);
			expect([token, tone]).toEqual(expected[status]);
		}
	});

	it("maps Campaign statuses to the agreed token and tone", () => {
		const expected = {
			DRAFT: ["neutral", "soft"],
			PENDING_REVIEW: ["info", "soft"],
			NEEDS_CHANGES: ["warning", "soft"],
			APPROVED: ["success", "soft"],
			SCHEDULED: ["info", "soft"],
			LIVE: ["success", "filled"],
			COMPLETED: ["neutral", "soft"],
			REJECTED: ["destructive", "filled"],
			PAUSED: ["warning", "soft"],
			ARCHIVED: ["neutral", "soft"],
		} as const;
		for (const status of CAMPAIGN_STATUSES) {
			const { token, tone } = statusVisual("campaign", status);
			expect([token, tone]).toEqual(expected[status]);
		}
	});

	it("uses the same visual where Advertiser and Campaign status names overlap", () => {
		for (const status of ADVERTISER_STATUSES) {
			if (!(CAMPAIGN_STATUSES as readonly string[]).includes(status)) continue;
			const advertiser = statusVisual("advertiser", status);
			const campaign = statusVisual("campaign", status as never);
			expect([campaign.token, campaign.tone, campaign.icon]).toEqual([
				advertiser.token,
				advertiser.tone,
				advertiser.icon,
			]);
		}
	});

	it("gives each Driver status the same visual as the Advertiser status", () => {
		for (const status of DRIVER_STATUSES) {
			const driver = statusVisual("driver", status);
			const advertiser = statusVisual("advertiser", status);
			expect([driver.token, driver.tone, driver.icon]).toEqual([
				advertiser.token,
				advertiser.tone,
				advertiser.icon,
			]);
			expect(driver.labelKey).toBe(`admin.drivers.statuses.${status}`);
		}
	});

	it("maps Document statuses to the agreed token and tone", () => {
		const expected = {
			PENDING: ["info", "soft"],
			APPROVED: ["success", "soft"],
			REJECTED: ["destructive", "soft"],
			NOT_SUBMITTED: ["neutral", "soft"],
		} as const;
		for (const status of DOCUMENT_DISPLAY_STATUSES) {
			const { token, tone, labelKey } = statusVisual("document", status);
			expect([token, tone]).toEqual(expected[status]);
			expect(labelKey).toBe(`admin.drivers.documents.statuses.${status}`);
		}
	});

	it("gives a fixable rejected Document a soft look but a final rejected Driver a filled one", () => {
		expect(statusVisual("document", "REJECTED").tone).toBe("soft");
		expect(statusVisual("driver", "REJECTED").tone).toBe("filled");
	});

	it("has a label key in English and Arabic for every status", () => {
		const all = [
			...ADVERTISER_STATUSES.map((s) => statusVisual("advertiser", s)),
			...DRIVER_STATUSES.map((s) => statusVisual("driver", s)),
			...DOCUMENT_DISPLAY_STATUSES.map((s) => statusVisual("document", s)),
			...CAMPAIGN_STATUSES.map((s) => statusVisual("campaign", s)),
		];
		for (const { labelKey } of all) {
			expect(typeof lookup(en, labelKey), labelKey).toBe("string");
			expect(typeof lookup(ar, labelKey), labelKey).toBe("string");
		}
	});

	it("gives a final REJECTED a filled look and a recoverable SUSPENDED a soft one", () => {
		expect(statusVisual("advertiser", "REJECTED").tone).toBe("filled");
		expect(statusVisual("advertiser", "SUSPENDED").tone).toBe("soft");
	});
});

describe("statusVisual for an Admin's directory state", () => {
	it("tells Invited, Active and Suspended apart, in both languages", () => {
		const visuals = ADMIN_STATES.map((state) => statusVisual("admin", state));
		expect(visuals.map((visual) => visual.token)).toEqual([
			"info",
			"success",
			"destructive",
		]);
		for (const { labelKey } of visuals) {
			expect(lookup(en, labelKey)).toEqual(expect.any(String));
			expect(lookup(ar, labelKey)).toEqual(expect.any(String));
		}
	});
});

describe("statusVisual for an Audit event's severity", () => {
	it("shows Critical destructive, Notice warning and Info success, each with a dot", () => {
		const visuals = (["critical", "notice", "info"] as const).map((severity) =>
			statusVisual("audit", severity),
		);
		expect(visuals.map(({ token, tone, icon }) => [token, tone, icon])).toEqual(
			[
				["destructive", "soft", "dot"],
				["warning", "soft", "dot"],
				["success", "soft", "dot"],
			],
		);
		for (const { labelKey } of visuals) {
			expect(lookup(en, labelKey)).toEqual(expect.any(String));
			expect(lookup(ar, labelKey)).toEqual(expect.any(String));
		}
	});
});
