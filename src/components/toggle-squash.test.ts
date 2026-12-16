import { describe, expect, it } from "vitest";
import { nextSquash, squashClass } from "./toggle-squash";

describe("toggle squash", () => {
	it("does not squash before the control is flipped", () => {
		expect(squashClass(null)).toBe("");
	});

	it("squashes on the first flip", () => {
		expect(squashClass(nextSquash(null))).not.toBe("");
	});

	it("restarts the squash on every flip, however quick", () => {
		const first = nextSquash(null);
		const second = nextSquash(first);
		const third = nextSquash(second);
		expect(squashClass(second)).not.toBe(squashClass(first));
		expect(squashClass(third)).not.toBe(squashClass(second));
	});

	it("only squashes when motion is allowed", () => {
		for (const cls of squashClass(nextSquash(null)).split(" ")) {
			expect(cls.startsWith("motion-safe:")).toBe(true);
		}
	});
});
