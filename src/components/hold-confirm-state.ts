/**
 * Hold to confirm: a confirm button that fires only after it has been held
 * for the hold time (`--duration-hold`). Held with the pointer, or with Space
 * or Enter from the keyboard.
 */
export type HoldSource = "pointer" | "Space" | "Enter";

export type HoldState =
	| { phase: "idle" }
	| { phase: "holding"; source: HoldSource; startedAt: number }
	| { phase: "confirmed" };

export type HoldEvent =
	/**
	 * `repeat`: an auto-repeat from a key already held down. It never starts a
	 * hold, so a key still held after a request finishes cannot fire again.
	 */
	| { type: "press"; source: HoldSource; at: number; repeat?: boolean }
	| { type: "release"; source: HoldSource; at: number }
	/** Time has moved on while holding (the hold timer ran out). */
	| { type: "tick"; at: number }
	/** Pointer leave or cancel, Escape, blur, or the button turning disabled. */
	| { type: "cancel" }
	/** Back to idle after a confirm, so the button can be held again. */
	| { type: "reset" };

export type HoldStep = { state: HoldState; fire: boolean };

export function nextHold(
	state: HoldState,
	event: HoldEvent,
	holdMs: number,
): HoldStep {
	switch (event.type) {
		case "press":
			if (state.phase !== "idle" || event.repeat) return { state, fire: false };
			return {
				state: { phase: "holding", source: event.source, startedAt: event.at },
				fire: false,
			};
		case "tick":
			if (state.phase !== "holding") return { state, fire: false };
			if (event.at - state.startedAt < holdMs) return { state, fire: false };
			return { state: { phase: "confirmed" }, fire: true };
		case "release":
			if (state.phase !== "holding" || event.source !== state.source) {
				return { state, fire: false };
			}
			if (event.at - state.startedAt >= holdMs) {
				return { state: { phase: "confirmed" }, fire: true };
			}
			return { state: { phase: "idle" }, fire: false };
		case "cancel":
			if (state.phase !== "holding") return { state, fire: false };
			return { state: { phase: "idle" }, fire: false };
		case "reset":
			return { state: { phase: "idle" }, fire: false };
	}
}

/** Steps the fill takes under reduced motion: it shows progress without moving smoothly. */
const REDUCED_MOTION_STEPS = 4;

/**
 * How much of the button the fill covers, 0 to 1. Under reduced motion it
 * jumps in a few still steps instead, reaching full only when the hold fires.
 */
export function holdFill(
	state: HoldState,
	now: number,
	holdMs: number,
	reducedMotion: boolean,
): number {
	if (state.phase === "idle") return 0;
	if (state.phase === "confirmed") return 1;
	const progress = Math.min(1, Math.max(0, (now - state.startedAt) / holdMs));
	if (!reducedMotion) return progress;
	return Math.floor(progress * REDUCED_MOTION_STEPS) / REDUCED_MOTION_STEPS;
}

/**
 * The confirm label as the words after "Hold to": "Delete Zone" becomes
 * "delete Zone". Arabic has no letter case, so it is unchanged.
 */
export function holdAction(confirmLabel: string, locale: string): string {
	return (
		confirmLabel.charAt(0).toLocaleLowerCase(locale) + confirmLabel.slice(1)
	);
}
