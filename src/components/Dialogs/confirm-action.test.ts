import { describe, expect, it } from "vitest";
import { startConfirmAction } from "./confirm-action";

describe("startConfirmAction", () => {
	it("acts at once when the action sends no request", () => {
		expect(startConfirmAction(() => undefined)).toEqual({
			kind: "immediate",
			ok: true,
		});
	});

	it("counts an immediate false or throw as not done", () => {
		expect(startConfirmAction(() => false)).toEqual({
			kind: "immediate",
			ok: false,
		});
		expect(
			startConfirmAction(() => {
				throw new Error("nope");
			}),
		).toEqual({ kind: "immediate", ok: false });
	});

	it("waits on a request, done unless it resolves false or rejects", async () => {
		const done = startConfirmAction(async () => undefined);
		const refused = startConfirmAction(async () => false);
		const failed = startConfirmAction(() => Promise.reject(new Error("500")));
		const outcomes = [done, refused, failed].map((outcome) =>
			outcome.kind === "request" ? outcome.done : outcome.kind,
		);
		await expect(Promise.all(outcomes)).resolves.toEqual([true, false, false]);
	});
});
