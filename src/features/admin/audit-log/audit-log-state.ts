import type { ErrorResponse, PaginationMeta } from "@/types";
import type { AuditQuery } from "./audit-log-search";
import type { AuditEvent } from "./types";

export type AuditLogError = Error | ErrorResponse;

/**
 * The timeline as loaded so far. Every filter change starts a new generation;
 * a response from an older one is dropped, so a slow answer can never replace
 * a newer filter's results.
 */
export type AuditLogState = {
	readonly generation: number;
	/** What every page of this generation asks for, `to` fixed at its start. */
	readonly query: AuditQuery | null;
	readonly status: "idle" | "loading" | "loadingMore" | "ready" | "error";
	readonly events: readonly AuditEvent[];
	readonly page: number;
	readonly meta: PaginationMeta | null;
	/** Only when the first page failed; a failed "load more" keeps the list. */
	readonly error: AuditLogError | null;
};

export type AuditLogAction =
	| { type: "start"; generation: number; query: AuditQuery }
	| { type: "loadMore"; generation: number }
	| {
			type: "loaded";
			generation: number;
			page: number;
			events: readonly AuditEvent[];
			meta: PaginationMeta | null;
	  }
	| { type: "failed"; generation: number; error: AuditLogError };

export const AUDIT_LOG_INITIAL: AuditLogState = {
	generation: 0,
	query: null,
	status: "idle",
	events: [],
	page: 0,
	meta: null,
	error: null,
};

export function auditLogReducer(
	state: AuditLogState,
	action: AuditLogAction,
): AuditLogState {
	if (action.type === "start") {
		return {
			...AUDIT_LOG_INITIAL,
			generation: action.generation,
			query: action.query,
			status: "loading",
		};
	}
	if (action.generation !== state.generation) {
		return state;
	}
	switch (action.type) {
		case "loadMore":
			return { ...state, status: "loadingMore" };
		case "loaded": {
			// Pages are fixed by `to`, but never show one event twice.
			const shown = new Set(state.events.map((event) => event.id));
			const added = action.events.filter((event) => !shown.has(event.id));
			return {
				...state,
				status: "ready",
				events: action.page === 1 ? action.events : [...state.events, ...added],
				page: action.page,
				meta: action.meta,
				error: null,
			};
		}
		case "failed":
			return state.page === 0
				? { ...state, status: "error", error: action.error }
				: { ...state, status: "ready" };
	}
}

/** Whether the backend holds more matching events than are shown. */
export function hasMoreEvents(state: AuditLogState): boolean {
	return state.meta !== null && state.events.length < state.meta.total;
}
