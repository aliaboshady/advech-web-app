import { useCallback, useRef } from "react";
import { magneticOffset, type Point } from "@/lib/pointer-motion";
import { usePointerTracking } from "./use-pointer-tracking";

/** Small on purpose: the button leans, it does not chase. */
const PULL = { strength: 0.25, maxOffset: 6 };
/** How close (px beyond its edges) the pointer must come to pull the button. */
const REACH = 24;

/**
 * Magnetic button: the element leans toward a nearby pointer and springs back
 * when it leaves (the spring is CSS, see `[data-magnetic]` in styles.css).
 * Returns a ref callback; pass `false` to opt out. Off on touch pointers and
 * under reduced motion.
 */
export function useMagnetic<T extends HTMLElement>(enabled: boolean) {
	const element = useRef<T | null>(null);
	const offset = useRef<Point>({ x: 0, y: 0 });

	const track = usePointerTracking<T>({
		reach: REACH,
		onMove: (reading) => {
			const node = element.current;
			if (!node) return;
			// The reading is from the moved box; measure from the resting one.
			offset.current = magneticOffset(
				{ x: reading.x + offset.current.x, y: reading.y + offset.current.y },
				PULL,
			);
			node.style.transform = `translate(${offset.current.x}px, ${offset.current.y}px)`;
		},
		onLeave: () => {
			offset.current = { x: 0, y: 0 };
			if (element.current) element.current.style.transform = "";
		},
	});

	return useCallback(
		(node: T | null) => {
			if (!enabled) return;
			element.current = node;
			const untrack = track(node);
			return () => {
				untrack?.();
				element.current = null;
			};
		},
		[enabled, track],
	);
}
