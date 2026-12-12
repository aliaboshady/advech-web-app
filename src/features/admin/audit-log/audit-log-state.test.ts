import { describe, expect, it } from "vitest";
import {
	AUDIT_LOG_INITIAL,
	type AuditLogState,
	auditLogReducer,
	hasMoreEvents,
} from "./audit-log-state";

const query = { to: "2026-12-12T12:00:00.000Z" };
const meta = (page: number, total: number) => ({
	page,
	limit: 20,
	total,
	totalPages: Math.ceil(total / 20),
});
const events = (...ids: string[]) =>
	ids.map((id) => ({ id }) as unknown as import("./types").AuditEvent);
const ids = (state: AuditLogState) => state.events.map((event) => event.id);

function loaded(
	state: AuditLogState,
	generation: number,
	page: number,
	list: string[],
	total: number,
) {
	return auditLogReducer(state, {
		type: "loaded",
		generation,
		page,
		events: events(...list),
		meta: meta(page, total),
	});
}

describe("auditLogReducer", () => {
	it("starts a new filter from page 1 with nothing shown", () => {
		const shown = loaded(
			auditLogReducer(AUDIT_LOG_INITIAL, {
				type: "start",
				generation: 1,
				query,
			}),
			1,
			1,
			["a"],
			1,
		);
		const restarted = auditLogReducer(shown, {
			type: "start",
			generation: 2,
			query,
		});
		expect(restarted).toMatchObject({
			generation: 2,
			status: "loading",
			page: 0,
			meta: null,
			error: null,
		});
		expect(ids(restarted)).toEqual([]);
	});

	it("appends the next page and keeps the query", () => {
		let state = auditLogReducer(AUDIT_LOG_INITIAL, {
			type: "start",
			generation: 1,
			query,
		});
		state = loaded(state, 1, 1, ["a", "b"], 3);
		expect(hasMoreEvents(state)).toBe(true);
		state = auditLogReducer(state, { type: "loadMore", generation: 1 });
		expect(state.status).toBe("loadingMore");
		state = loaded(state, 1, 2, ["b", "c"], 3);
		expect(ids(state)).toEqual(["a", "b", "c"]);
		expect(state).toMatchObject({ page: 2, status: "ready", query });
		expect(hasMoreEvents(state)).toBe(false);
	});

	it("never lets a slow earlier response replace a newer filter's results", () => {
		let state = auditLogReducer(AUDIT_LOG_INITIAL, {
			type: "start",
			generation: 1,
			query,
		});
		state = auditLogReducer(state, { type: "start", generation: 2, query });
		state = loaded(state, 2, 1, ["new"], 1);
		state = loaded(state, 1, 1, ["old"], 1);
		expect(ids(state)).toEqual(["new"]);
		state = auditLogReducer(state, {
			type: "failed",
			generation: 1,
			error: new Error("late"),
		});
		expect(state.status).toBe("ready");
		expect(state.error).toBeNull();
	});

	it("shows a first-page failure as a load error", () => {
		let state = auditLogReducer(AUDIT_LOG_INITIAL, {
			type: "start",
			generation: 1,
			query,
		});
		const error = new Error("down");
		state = auditLogReducer(state, { type: "failed", generation: 1, error });
		expect(state).toMatchObject({ status: "error", error });
	});

	it("keeps what is shown when loading more fails", () => {
		let state = auditLogReducer(AUDIT_LOG_INITIAL, {
			type: "start",
			generation: 1,
			query,
		});
		state = loaded(state, 1, 1, ["a"], 2);
		state = auditLogReducer(state, { type: "loadMore", generation: 1 });
		state = auditLogReducer(state, {
			type: "failed",
			generation: 1,
			error: new Error("down"),
		});
		expect(state.status).toBe("ready");
		expect(ids(state)).toEqual(["a"]);
		expect(hasMoreEvents(state)).toBe(true);
	});
});
