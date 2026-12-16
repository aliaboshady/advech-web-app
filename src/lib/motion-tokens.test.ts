import { describe, expect, it } from "vitest";
import { parseDurationMs } from "./motion-tokens";

describe("parseDurationMs", () => {
	it("reads milliseconds and seconds", () => {
		expect(parseDurationMs("320ms")).toBe(320);
		expect(parseDurationMs(" 1000ms ")).toBe(1000);
		expect(parseDurationMs("0.2s")).toBe(200);
	});

	it("gives null when there is no duration to read", () => {
		expect(parseDurationMs("")).toBeNull();
		expect(parseDurationMs("var(--duration-slow)")).toBeNull();
	});
});
