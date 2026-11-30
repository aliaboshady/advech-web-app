import { describe, expect, it } from "vitest";
import { offeredLifecycleMoves } from "./lifecycle-moves";
import { CAMPAIGN_STATUSES, CampaignStatus } from "./types";

// Mirrors the backend's status sets for submit, withdraw, archive and delete.
const EXPECTED: Record<CampaignStatus, readonly unknown[]> = {
	DRAFT: [
		{ move: "submit", prompt: "immediate" },
		{ move: "delete", prompt: "destructiveConfirm" },
	],
	NEEDS_CHANGES: [
		{ move: "submit", prompt: "immediate" },
		{ move: "archive", prompt: "confirm" },
	],
	PENDING_REVIEW: [
		{ move: "withdraw", prompt: "confirm" },
		{ move: "archive", prompt: "confirm" },
	],
	APPROVED: [{ move: "archive", prompt: "confirm" }],
	SCHEDULED: [{ move: "archive", prompt: "confirm" }],
	LIVE: [{ move: "archive", prompt: "confirm" }],
	COMPLETED: [{ move: "archive", prompt: "confirm" }],
	REJECTED: [{ move: "archive", prompt: "confirm" }],
	PAUSED: [{ move: "archive", prompt: "confirm" }],
	ARCHIVED: [],
};

describe("offeredLifecycleMoves", () => {
	it("covers every Campaign status", () => {
		expect(Object.keys(EXPECTED).sort()).toEqual([...CAMPAIGN_STATUSES].sort());
	});

	it.each(CAMPAIGN_STATUSES)("offers the backend's moves for %s", (status) => {
		expect(offeredLifecycleMoves(status)).toEqual(EXPECTED[status]);
	});
});
