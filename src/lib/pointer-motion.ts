/**
 * Pure maths for effects that follow the pointer (Magnetic button, Velocity
 * tilt). Client pixels in, pixels out: no DOM, so it stays testable.
 */

export type Point = { readonly x: number; readonly y: number };

export type Box = {
	readonly left: number;
	readonly top: number;
	readonly width: number;
	readonly height: number;
};

/** The pointer measured from an element's centre, with the element's size. */
export type RelativePointer = {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
};

/**
 * Where the pointer sits relative to the centre of `box`, or null when it is
 * further than `reach` pixels outside the box's edges.
 */
export function pointerRelativeTo(
	pointer: Point,
	box: Box,
	reach: number,
): RelativePointer | null {
	const inside =
		pointer.x >= box.left - reach &&
		pointer.x <= box.left + box.width + reach &&
		pointer.y >= box.top - reach &&
		pointer.y <= box.top + box.height + reach;
	if (!inside) return null;
	return {
		x: pointer.x - (box.left + box.width / 2),
		y: pointer.y - (box.top + box.height / 2),
		width: box.width,
		height: box.height,
	};
}

/** A pointer position in client pixels at a time in milliseconds. */
export type PointerSample = Point & { readonly t: number };

const STILL: Point = { x: 0, y: 0 };

/**
 * How fast the pointer moved between two samples, in pixels per millisecond
 * on each axis. Still when there is no earlier sample or no time has passed.
 */
export function pointerVelocity(
	previous: PointerSample | null,
	next: PointerSample,
): Point {
	if (previous === null) return STILL;
	const elapsed = next.t - previous.t;
	if (elapsed <= 0) return STILL;
	return {
		x: (next.x - previous.x) / elapsed,
		y: (next.y - previous.y) / elapsed,
	};
}

/**
 * How far a magnetic element leans toward a pointer measured from its centre
 * (in its resting place): `strength` of the way there, capped at `maxOffset`
 * pixels in any direction. The pull never exceeds the full distance, so the
 * element never moves out from under the pointer and clicks stay accurate.
 */
export function magneticOffset(
	pointer: Point,
	{ strength, maxOffset }: { strength: number; maxOffset: number },
): Point {
	const distance = Math.hypot(pointer.x, pointer.y);
	if (distance === 0) return STILL;
	const lean = Math.min(distance * Math.min(strength, 1), maxOffset);
	return {
		x: (pointer.x / distance) * lean,
		y: (pointer.y / distance) * lean,
	};
}
