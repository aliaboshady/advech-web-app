/**
 * The motion duration tokens for logic (timers, the hold time). The CSS in
 * styles.css is the source; these mirror it and are the fallback when it
 * can't be read. The styles test checks the two match.
 */
export const DURATION_MS = {
	fast: 120,
	base: 200,
	slow: 320,
	hold: 1000,
} as const;

export type DurationToken = keyof typeof DURATION_MS;

/** A CSS duration ("320ms", "0.2s") in ms, or null when it isn't one. */
export function parseDurationMs(value: string): number | null {
	const match = /^\s*(\d*\.?\d+)(ms|s)\s*$/.exec(value);
	if (!match) return null;
	const amount = Number.parseFloat(match[1]);
	return match[2] === "ms" ? amount : amount * 1000;
}

/** `--duration-<token>` in ms, read from the page so logic follows the CSS. */
export function durationMs(token: DurationToken): number {
	const value = getComputedStyle(document.documentElement).getPropertyValue(
		`--duration-${token}`,
	);
	return parseDurationMs(value) ?? DURATION_MS[token];
}

/** `--duration-slow` in ms: Button to progress's ✓ hold and width change. */
export function successHoldMs() {
	return durationMs("slow");
}
