import { useCallback, useRef } from "react";
import { durationMs } from "@/lib/motion-tokens";
import { easeTiltToward, type Tilt, velocityTilt } from "@/lib/pointer-motion";
import { usePointerTracking } from "./use-pointer-tracking";

/** Gentle on purpose: a showcase card sways, it does not flip. */
const TILT = { degreesPerSpeed: 6, maxAngle: 10 };
/** How much of the way to each new reading the card moves per frame. */
const EASE = 0.3;
const FLAT: Tilt = { rotateX: 0, rotateY: 0 };

/**
 * Velocity tilt: the element tilts in 3D by how fast the pointer moves across
 * it, and settles back when the pointer stops or leaves. The settle spring is
 * CSS: give the element `data-settling:ease-spring` (see VelocityTiltDemo).
 * Showcase and preview surfaces only (DESIGN.md). Returns a ref callback. Off
 * on touch pointers and under reduced motion.
 */
export function useVelocityTilt<T extends HTMLElement>() {
	const element = useRef<T | null>(null);
	const tilt = useRef<Tilt>(FLAT);
	const stillTimer = useRef(0);

	const settle = useCallback(() => {
		window.clearTimeout(stillTimer.current);
		tilt.current = FLAT;
		const node = element.current;
		if (!node) return;
		node.dataset.settling = "";
		node.style.transform = "";
	}, []);

	const track = usePointerTracking<T>({
		onMove: ({ velocity }) => {
			const node = element.current;
			if (!node) return;
			tilt.current = easeTiltToward(
				tilt.current,
				velocityTilt(velocity, TILT),
				EASE,
			);
			delete node.dataset.settling;
			node.style.transform = `perspective(800px) rotateX(${tilt.current.rotateX}deg) rotateY(${tilt.current.rotateY}deg)`;
			window.clearTimeout(stillTimer.current);
			// Settle back once the pointer has been still for `--duration-fast`.
			stillTimer.current = window.setTimeout(settle, durationMs("fast"));
		},
		onLeave: settle,
	});

	return useCallback(
		(node: T | null) => {
			element.current = node;
			const untrack = track(node);
			return () => {
				untrack?.();
				window.clearTimeout(stillTimer.current);
				element.current = null;
			};
		},
		[track],
	);
}
