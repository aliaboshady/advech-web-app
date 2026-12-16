import { useCallback, useState } from "react";

/**
 * Toggle squash (DESIGN.md "Motion patterns"): a two-state control squashes
 * briefly as it flips. Two identical keyframes alternate so every flip
 * restarts the animation, even mid-squash; `null` means "never flipped", so
 * nothing squashes on mount.
 */
export type SquashPhase = "a" | "b" | null;

export function nextSquash(phase: SquashPhase): Exclude<SquashPhase, null> {
	return phase === "a" ? "b" : "a";
}

// Full class names so Tailwind picks them up.
const SQUASH_CLASSES = {
	a: "motion-safe:animate-toggle-squash-a",
	b: "motion-safe:animate-toggle-squash-b",
} as const;

export function squashClass(phase: SquashPhase): string {
	return phase === null ? "" : SQUASH_CLASSES[phase];
}

/** Returns the class to put on the control and a callback to call on each flip. */
export function useToggleSquash(): [string, () => void] {
	const [phase, setPhase] = useState<SquashPhase>(null);
	const squash = useCallback(() => setPhase(nextSquash), []);
	return [squashClass(phase), squash];
}
