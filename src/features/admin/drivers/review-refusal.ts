import { STALE_DRIVER_CODES } from "./stale-driver-codes";

/**
 * What the page does with a refused Review.
 * `promptReload`: another Admin's Review got there first; the Admin reloads and
 * drafts again. `reload`: the checklist moved on, so fetch it again.
 * `keep`: the draft itself is wrong and can be corrected in place.
 */
export type ReviewRefusal = "promptReload" | "reload" | "keep";

export function reviewRefusal(code: string): ReviewRefusal {
	if (code === "REVIEW_STALE") {
		return "promptReload";
	}
	return STALE_DRIVER_CODES.has(code) ? "reload" : "keep";
}
