import { describe, expect, it } from "vitest";
import {
	CAMPAIGN_LIFECYCLE_MOVES,
	offeredLifecycleMoves,
	offersMove,
	promptFor,
} from "./lifecycle-moves";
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

describe("promptFor and offersMove", () => {
	it("give the prompt of an offered move", () => {
		expect(promptFor("DRAFT", "delete")).toBe("destructiveConfirm");
		expect(offersMove("DRAFT", "delete")).toBe(true);
	});

	it("give nothing for a move the status does not allow", () => {
		expect(promptFor("LIVE", "withdraw")).toBeUndefined();
		expect(offersMove("LIVE", "withdraw")).toBe(false);
	});

	it.each(
		CAMPAIGN_STATUSES,
	)("agree with the offered moves for %s", (status) => {
		const offered = EXPECTED[status].map(
			(entry) => (entry as { move: string }).move,
		);
		for (const move of CAMPAIGN_LIFECYCLE_MOVES) {
			expect(offersMove(status, move)).toBe(offered.includes(move));
		}
	});
});
