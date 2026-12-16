import { describe, expect, it } from "vitest";
import {
	easeTiltToward,
	magneticOffset,
	pointerRelativeTo,
	pointerVelocity,
	velocityTilt,
} from "./pointer-motion";

// A 100×40 box whose top-left corner is at (200, 100): centre (250, 120).
const box = { left: 200, top: 100, width: 100, height: 40 };

describe("pointerRelativeTo", () => {
	it("measures the pointer from the element's centre", () => {
		expect(pointerRelativeTo({ x: 280, y: 110 }, box, 0)).toEqual({
			x: 30,
			y: -10,
			width: 100,
			height: 40,
		});
	});

	it("is null when the pointer is outside the element", () => {
		expect(pointerRelativeTo({ x: 310, y: 120 }, box, 0)).toBeNull();
	});

	it("counts a pointer within reach of the edge as nearby", () => {
		expect(pointerRelativeTo({ x: 310, y: 120 }, box, 16)).toEqual({
			x: 60,
			y: 0,
			width: 100,
			height: 40,
		});
		expect(pointerRelativeTo({ x: 250, y: 157 }, box, 16)).toBeNull();
	});
});

describe("pointerVelocity", () => {
	it("is the distance moved per millisecond on each axis", () => {
		expect(
			pointerVelocity({ x: 0, y: 0, t: 1000 }, { x: 30, y: -12, t: 1016 }),
		).toEqual({ x: 1.875, y: -0.75 });
	});

	it("is still when there is no earlier sample", () => {
		expect(pointerVelocity(null, { x: 30, y: 10, t: 16 })).toEqual({
			x: 0,
			y: 0,
		});
	});

	it("is still when no time has passed, rather than infinite", () => {
		expect(
			pointerVelocity({ x: 0, y: 0, t: 16 }, { x: 30, y: 10, t: 16 }),
		).toEqual({ x: 0, y: 0 });
	});
});

describe("magneticOffset", () => {
	const pull = { strength: 0.25, maxOffset: 6 };

	it("stays put when the pointer is on the centre", () => {
		expect(magneticOffset({ x: 0, y: 0 }, pull)).toEqual({ x: 0, y: 0 });
	});

	it("leans a fraction of the way toward the pointer", () => {
		expect(magneticOffset({ x: 20, y: -8 }, pull)).toEqual({ x: 5, y: -2 });
	});

	it("never leans further than the maximum offset, in any direction", () => {
		expect(magneticOffset({ x: -100, y: 0 }, pull)).toEqual({ x: -6, y: 0 });
		const diagonal = magneticOffset({ x: 60, y: 80 }, pull);
		expect(diagonal.x).toBeCloseTo(3.6);
		expect(diagonal.y).toBeCloseTo(4.8);
	});

	it("never moves past the pointer, so a click on the button still lands on it", () => {
		const pointer = { x: 3, y: 2 };
		const offset = magneticOffset(pointer, { strength: 0.9, maxOffset: 6 });
		expect(Math.abs(offset.x)).toBeLessThan(Math.abs(pointer.x));
		expect(Math.abs(offset.y)).toBeLessThan(Math.abs(pointer.y));
		const overpowered = magneticOffset(pointer, { strength: 4, maxOffset: 6 });
		expect(overpowered.x).toBeCloseTo(pointer.x);
		expect(overpowered.y).toBeCloseTo(pointer.y);
	});
});

describe("velocityTilt", () => {
	const tilt = { degreesPerSpeed: 4, maxAngle: 10 };

	it("is flat when the pointer is still", () => {
		expect(velocityTilt({ x: 0, y: 0 }, tilt)).toEqual({
			rotateX: 0,
			rotateY: 0,
		});
	});

	it("turns away from the direction of travel, harder the faster it goes", () => {
		// Right at 1 px/ms: the right edge recedes. Down at 0.5 px/ms: the bottom edge recedes.
		expect(velocityTilt({ x: 1, y: 0.5 }, tilt)).toEqual({
			rotateX: -2,
			rotateY: 4,
		});
		expect(velocityTilt({ x: -2, y: -1 }, tilt)).toEqual({
			rotateX: 4,
			rotateY: -8,
		});
	});

	it("never tilts past the maximum angle on either axis", () => {
		expect(velocityTilt({ x: 12, y: -30 }, tilt)).toEqual({
			rotateX: 10,
			rotateY: 10,
		});
		expect(velocityTilt({ x: -12, y: 30 }, tilt)).toEqual({
			rotateX: -10,
			rotateY: -10,
		});
	});
});

describe("easeTiltToward", () => {
	it("moves part of the way from the current tilt to the target", () => {
		expect(
			easeTiltToward(
				{ rotateX: 0, rotateY: 8 },
				{ rotateX: -4, rotateY: 0 },
				0.25,
			),
		).toEqual({ rotateX: -1, rotateY: 6 });
	});

	it("lands on the target when the weight is whole", () => {
		expect(
			easeTiltToward(
				{ rotateX: 3, rotateY: -3 },
				{ rotateX: 5, rotateY: 1 },
				1,
			),
		).toEqual({ rotateX: 5, rotateY: 1 });
	});
});
