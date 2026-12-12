/**
 * Refusals meaning the Driver or a Document changed since the page loaded.
 * The page closes any dialog, shows the mapped message and reloads the Driver.
 */
export const STALE_DRIVER_CODES: ReadonlySet<string> = new Set([
	"DRIVER_NOT_FOUND",
	"DRIVER_DOCUMENT_NOT_FOUND",
	"DRIVER_NOT_IN_REVIEW",
	"DOCUMENT_NOT_REVIEWABLE",
	"DOCUMENT_NOT_REVISABLE",
	"REVIEW_INCOMPLETE",
	"INVALID_STATUS_TRANSITION",
	"CHECKLIST_NOT_APPROVED",
]);
