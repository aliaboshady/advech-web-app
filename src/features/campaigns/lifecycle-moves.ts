import { isCampaignEditable } from "./is-campaign-editable";
import { CampaignStatus } from "./types";

export const CAMPAIGN_LIFECYCLE_MOVES = [
	"submit",
	"withdraw",
	"archive",
	"delete",
] as const;

export type CampaignLifecycleMove = (typeof CAMPAIGN_LIFECYCLE_MOVES)[number];

/**
 * What the Advertiser must confirm before the move is sent. One-way moves
 * (archive, delete) are `destructiveConfirm`: their confirm button is held.
 */
export type MovePrompt = "immediate" | "confirm" | "destructiveConfirm";

export type OfferedLifecycleMove = {
	readonly move: CampaignLifecycleMove;
	readonly prompt: MovePrompt;
};

const isWithdrawable = (status: CampaignStatus) => status === "PENDING_REVIEW";
const isArchivable = (status: CampaignStatus) =>
	status !== "DRAFT" && status !== "ARCHIVED";
const isDeletable = (status: CampaignStatus) => status === "DRAFT";

/**
 * Lifecycle moves the backend allows for a Campaign in this status.
 * Every surface that offers a move reads it from here.
 */
export function offeredLifecycleMoves(
	status: CampaignStatus,
): readonly OfferedLifecycleMove[] {
	const moves: OfferedLifecycleMove[] = [];
	if (isCampaignEditable(status)) {
		moves.push({ move: "submit", prompt: "immediate" });
	}
	if (isWithdrawable(status)) {
		moves.push({ move: "withdraw", prompt: "confirm" });
	}
	if (isArchivable(status)) {
		moves.push({ move: "archive", prompt: "destructiveConfirm" });
	}
	if (isDeletable(status)) {
		moves.push({ move: "delete", prompt: "destructiveConfirm" });
	}
	return moves;
}

/** What the Advertiser must confirm for this move, or undefined when it is not offered. */
export function promptFor(
	status: CampaignStatus,
	move: CampaignLifecycleMove,
): MovePrompt | undefined {
	return offeredLifecycleMoves(status).find((offered) => offered.move === move)
		?.prompt;
}

/** True when the backend allows this move for a Campaign in this status. */
export function offersMove(
	status: CampaignStatus,
	move: CampaignLifecycleMove,
): boolean {
	return promptFor(status, move) !== undefined;
}
