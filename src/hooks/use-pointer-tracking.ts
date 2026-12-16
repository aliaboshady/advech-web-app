import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import {
	type Point,
	type PointerSample,
	pointerRelativeTo,
	pointerVelocity,
	type RelativePointer,
} from "@/lib/pointer-motion";

/** One reading of the pointer while it is over or near the tracked element. */
export type PointerReading = RelativePointer & {
	/** Pixels per millisecond on each axis since the previous reading. */
	readonly velocity: Point;
};

type Options = {
	/** Pixels outside the element's edges that still count as nearby. */
	readonly reach?: number;
	/** Called at most once per frame while the pointer is over or near. */
	readonly onMove: (reading: PointerReading) => void;
	/** Called once when the pointer moves away, leaves the window, or the effect turns off. */
	readonly onLeave: () => void;
};

const FINE_POINTER = "(pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
	if (typeof window === "undefined" || !window.matchMedia) return () => {};
	const queries = [FINE_POINTER, REDUCED_MOTION].map((q) =>
		window.matchMedia(q),
	);
	for (const q of queries) q.addEventListener("change", onChange);
	return () => {
		for (const q of queries) q.removeEventListener("change", onChange);
	};
}

function pointerEffectsAllowed() {
	if (typeof window === "undefined" || !window.matchMedia) return false;
	return (
		window.matchMedia(FINE_POINTER).matches &&
		!window.matchMedia(REDUCED_MOTION).matches
	);
}

/**
 * Whether effects that follow the pointer may run: a fine (mouse) pointer and
 * no reduced-motion preference. Off on touch and under reduced motion.
 */
export function usePointerEffectsAllowed() {
	return useSyncExternalStore(subscribe, pointerEffectsAllowed, () => false);
}

/**
 * Follows the pointer while it is over the element, or within `reach` pixels
 * of it, and reports its position from the element's centre and its velocity.
 * Shared by Magnetic button and Velocity tilt. Does nothing on touch pointers
 * or under reduced motion. Returns a ref callback for the tracked element.
 *
 * Positions come from the element's current box, transforms included: an
 * effect that moves the element must add its own offset back.
 */
export function usePointerTracking<T extends HTMLElement>({
	reach = 0,
	onMove,
	onLeave,
}: Options) {
	const allowed = usePointerEffectsAllowed();
	const handlers = useRef({ onMove, onLeave });
	useEffect(() => {
		handlers.current = { onMove, onLeave };
	});

	return useCallback(
		(element: T | null) => {
			if (!element || !allowed) return;
			let frame = 0;
			let latest: PointerEvent | null = null;
			let previous: PointerSample | null = null;

			const leave = () => {
				if (previous === null) return;
				previous = null;
				handlers.current.onLeave();
			};
			const read = () => {
				frame = 0;
				if (!latest) return;
				const sample = {
					x: latest.clientX,
					y: latest.clientY,
					t: latest.timeStamp,
				};
				const relative = pointerRelativeTo(
					sample,
					element.getBoundingClientRect(),
					reach,
				);
				if (relative === null) return leave();
				const velocity = pointerVelocity(previous, sample);
				previous = sample;
				handlers.current.onMove({ ...relative, velocity });
			};
			const move = (event: PointerEvent) => {
				if (event.pointerType !== "mouse" && event.pointerType !== "pen")
					return;
				latest = event;
				if (!frame) frame = requestAnimationFrame(read);
			};

			window.addEventListener("pointermove", move, { passive: true });
			document.documentElement.addEventListener("pointerleave", leave);
			return () => {
				window.removeEventListener("pointermove", move);
				document.documentElement.removeEventListener("pointerleave", leave);
				cancelAnimationFrame(frame);
				leave();
			};
		},
		[allowed, reach],
	);
}
