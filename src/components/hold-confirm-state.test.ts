import { describe, expect, it } from "vitest";
import {
	type HoldEvent,
	type HoldState,
	holdAction,
	holdFill,
	nextHold,
} from "./hold-confirm-state";

const HOLD = 1000;
const idle: HoldState = { phase: "idle" };

/** Runs events in order; returns the final state and how many times it fired. */
function run(events: HoldEvent[], from: HoldState = idle) {
	let state = from;
	let fired = 0;
	for (const event of events) {
		const step = nextHold(state, event, HOLD);
		state = step.state;
		if (step.fire) fired += 1;
	}
	return { state, fired };
}

describe("nextHold", () => {
	it("confirms once the full hold has passed", () => {
		const result = run([
			{ type: "press", source: "pointer", at: 0 },
			{ type: "tick", at: 1000 },
		]);
		expect(result.fired).toBe(1);
		expect(result.state.phase).toBe("confirmed");
	});

	it("does not confirm before the full hold", () => {
		const result = run([
			{ type: "press", source: "pointer", at: 0 },
			{ type: "tick", at: 999 },
		]);
		expect(result.fired).toBe(0);
		expect(result.state.phase).toBe("holding");
	});

	it("cancels when released early, and a later tick does not fire", () => {
		const result = run([
			{ type: "press", source: "pointer", at: 0 },
			{ type: "release", source: "pointer", at: 600 },
			{ type: "tick", at: 1000 },
		]);
		expect(result.fired).toBe(0);
		expect(result.state.phase).toBe("idle");
	});

	it("cancels on pointer leave, Escape or blur", () => {
		const result = run([
			{ type: "press", source: "pointer", at: 0 },
			{ type: "cancel" },
			{ type: "tick", at: 1000 },
		]);
		expect(result.fired).toBe(0);
		expect(result.state.phase).toBe("idle");
	});

	it("works from a held Space, ignoring key repeats", () => {
		const result = run([
			{ type: "press", source: "Space", at: 0 },
			{ type: "press", source: "Space", at: 500 },
			{ type: "press", source: "Space", at: 900 },
			{ type: "tick", at: 1000 },
		]);
		expect(result.fired).toBe(1);
	});

	it("works from a held Enter, and releasing it early cancels", () => {
		expect(
			run([
				{ type: "press", source: "Enter", at: 0 },
				{ type: "tick", at: 1000 },
			]).fired,
		).toBe(1);
		expect(
			run([
				{ type: "press", source: "Enter", at: 0 },
				{ type: "release", source: "Enter", at: 300 },
				{ type: "tick", at: 1000 },
			]).fired,
		).toBe(0);
	});

	it("keeps holding when something other than what started it is released", () => {
		const result = run([
			{ type: "press", source: "Space", at: 0 },
			{ type: "release", source: "pointer", at: 400 },
			{ type: "tick", at: 1000 },
		]);
		expect(result.fired).toBe(1);
	});

	it("confirms when released after the full hold, even if the timer ran late", () => {
		const result = run([
			{ type: "press", source: "pointer", at: 0 },
			{ type: "release", source: "pointer", at: 1010 },
		]);
		expect(result.fired).toBe(1);
		expect(result.state.phase).toBe("confirmed");
	});

	it("fires exactly once per hold", () => {
		const result = run([
			{ type: "press", source: "pointer", at: 0 },
			{ type: "tick", at: 1000 },
			{ type: "tick", at: 1200 },
			{ type: "release", source: "pointer", at: 1300 },
			{ type: "press", source: "pointer", at: 1400 },
			{ type: "tick", at: 2500 },
		]);
		expect(result.fired).toBe(1);
	});

	it("can be held again after a reset", () => {
		const result = run([
			{ type: "press", source: "pointer", at: 0 },
			{ type: "tick", at: 1000 },
			{ type: "reset" },
			{ type: "press", source: "pointer", at: 2000 },
			{ type: "tick", at: 3000 },
		]);
		expect(result.fired).toBe(2);
	});

	it("does not start a new hold from a key still held after a reset", () => {
		const result = run([
			{ type: "press", source: "Enter", at: 0 },
			{ type: "tick", at: 1000 },
			{ type: "reset" },
			{ type: "press", source: "Enter", at: 1500, repeat: true },
			{ type: "tick", at: 3000 },
		]);
		expect(result.fired).toBe(1);
		expect(result.state.phase).toBe("idle");
	});
});

describe("holdFill", () => {
	const holding: HoldState = {
		phase: "holding",
		source: "pointer",
		startedAt: 0,
	};

	it("is empty when idle and full once confirmed", () => {
		expect(holdFill(idle, 500, HOLD, false)).toBe(0);
		expect(holdFill({ phase: "confirmed" }, 500, HOLD, false)).toBe(1);
	});

	it("follows the time held", () => {
		expect(holdFill(holding, 250, HOLD, false)).toBe(0.25);
		expect(holdFill(holding, 1500, HOLD, false)).toBe(1);
	});

	it("moves in a few still steps under reduced motion, never early to full", () => {
		expect(holdFill(holding, 100, HOLD, true)).toBe(0);
		expect(holdFill(holding, 300, HOLD, true)).toBe(0.25);
		expect(holdFill(holding, 999, HOLD, true)).toBe(0.75);
		expect(holdFill(holding, 1000, HOLD, true)).toBe(1);
	});
});

describe("holdAction", () => {
	it("turns an English confirm label into the words after 'Hold to'", () => {
		expect(holdAction("Delete Zone", "en")).toBe("delete Zone");
		expect(holdAction("Remove all", "en")).toBe("remove all");
	});

	it("leaves Arabic labels as they are", () => {
		expect(holdAction("حذف المنطقة", "ar")).toBe("حذف المنطقة");
	});
});
