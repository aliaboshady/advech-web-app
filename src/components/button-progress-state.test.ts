import { describe, expect, it } from "vitest";
import { nextProgress, progressEventFor } from "./button-progress-state";

const SUCCESS_HOLD_MS = 320;

describe("nextProgress", () => {
	it("goes pending when a request starts", () => {
		expect(nextProgress("idle", { type: "start" }, SUCCESS_HOLD_MS)).toEqual({
			state: "pending",
		});
	});

	it("shows success when the request succeeds, held for the success hold", () => {
		expect(
			nextProgress("pending", { type: "finish", ok: true }, SUCCESS_HOLD_MS),
		).toEqual({ state: "success", settleAfterMs: 320 });
	});

	it("returns to the label once the success hold has passed", () => {
		expect(
			nextProgress("success", { type: "settle" }, SUCCESS_HOLD_MS),
		).toEqual({ state: "idle" });
	});

	it("returns straight to the label when the request fails", () => {
		expect(
			nextProgress("pending", { type: "finish", ok: false }, SUCCESS_HOLD_MS),
		).toEqual({ state: "idle" });
	});

	it("ignores a finish that arrives when nothing is pending", () => {
		expect(
			nextProgress("idle", { type: "finish", ok: true }, SUCCESS_HOLD_MS),
		).toEqual({ state: "idle" });
	});

	it("ignores a late settle after a new request has started", () => {
		expect(
			nextProgress("pending", { type: "settle" }, SUCCESS_HOLD_MS),
		).toEqual({ state: "pending" });
	});

	it("goes pending again when a new request starts during the success hold", () => {
		expect(nextProgress("success", { type: "start" }, SUCCESS_HOLD_MS)).toEqual(
			{ state: "pending" },
		);
	});
});

describe("progressEventFor", () => {
	it("starts when loading turns on", () => {
		expect(progressEventFor({ wasLoading: false, loading: true })).toEqual({
			type: "start",
		});
	});
	it("finishes ok when loading turns off with success reported", () => {
		expect(
			progressEventFor({ wasLoading: true, loading: false, success: true }),
		).toEqual({ type: "finish", ok: true });
	});
	it("finishes as a failure when loading turns off without success", () => {
		expect(progressEventFor({ wasLoading: true, loading: false })).toEqual({
			type: "finish",
			ok: false,
		});
	});
	it("sends nothing while loading is unchanged", () => {
		expect(progressEventFor({ wasLoading: true, loading: true })).toBeNull();
		expect(
			progressEventFor({ wasLoading: false, loading: false, success: true }),
		).toBeNull();
	});
});
