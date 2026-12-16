import { CheckIcon, LoaderCircleIcon } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import {
	type ButtonProgress,
	type ButtonProgressEvent,
	nextProgress,
	progressEventFor,
} from "@/components/button-progress-state";

/** A motion duration token (for example `--duration-hold`) in ms. */
export function durationTokenMs(name: string, fallbackMs: number) {
	const value = getComputedStyle(document.documentElement)
		.getPropertyValue(name)
		.trim();
	const ms = Number.parseFloat(value);
	if (Number.isNaN(ms)) return fallbackMs;
	return value.endsWith("ms") ? ms : ms * 1000;
}

/** `--duration-slow` in ms: the ✓ hold and the width change. */
export function successHoldMs() {
	return durationTokenMs("--duration-slow", 320);
}

/**
 * Drives Button to progress for one button: follows `loading` (and `success`,
 * read when loading turns off) through the pure state machine, and animates
 * the button's width between its label and the narrowed state. Returns what
 * the button shows; `loading` shows as pending from the very first render.
 */
const STATUS_ID = "button-progress-status";

/**
 * Says pending and success through one polite live region on the page. It is
 * created once and kept, so screen readers already watch it when it speaks,
 * and the button's own markup and name stay unchanged.
 */
function announce(message: string) {
	let region = document.getElementById(STATUS_ID);
	if (!region) {
		region = document.createElement("div");
		region.id = STATUS_ID;
		region.setAttribute("role", "status");
		region.className = "sr-only";
		document.body.append(region);
	}
	region.textContent = message;
}

export function useButtonProgress(
	ref: React.RefObject<HTMLButtonElement | null>,
	loading: boolean,
	success: boolean,
): ButtonProgress {
	const { t } = useTranslation();
	const [progress, setProgress] = React.useState<ButtonProgress>("idle");
	const progressRef = React.useRef(progress);
	progressRef.current = progress;
	const wasLoading = React.useRef(false);
	const shown: ButtonProgress = loading ? "pending" : progress;

	// The width the button had before this render changed what it shows. Read
	// during render, while the DOM still holds the previous commit.
	const lastShown = React.useRef<ButtonProgress>("idle");
	const fromWidth = React.useRef<number | null>(null);
	if (
		shown !== lastShown.current &&
		fromWidth.current === null &&
		ref.current
	) {
		fromWidth.current = ref.current.offsetWidth;
	}

	const send = React.useCallback((event: ButtonProgressEvent) => {
		const step = nextProgress(progressRef.current, event, successHoldMs());
		progressRef.current = step.state;
		setProgress(step.state);
		if (step.settleAfterMs !== undefined) {
			window.setTimeout(() => send({ type: "settle" }), step.settleAfterMs);
		}
	}, []);

	React.useLayoutEffect(() => {
		const event = progressEventFor({
			wasLoading: wasLoading.current,
			loading,
			success,
		});
		wasLoading.current = loading;
		if (event) send(event);
	}, [loading, success, send]);

	// Width: from where it was to where the new content puts it. Busy states
	// narrow to a square (even a full-width button); idle returns to the label.
	React.useLayoutEffect(() => {
		if (shown === lastShown.current) return;
		lastShown.current = shown;
		if (shown === "pending") announce(t("common.buttonPending"));
		if (shown === "success") announce(t("common.buttonDone"));
		const el = ref.current;
		const from = fromWidth.current;
		fromWidth.current = null;
		if (!el || from === null) return;
		const busy = shown !== "idle";
		el.style.width = "";
		const to = busy ? el.offsetHeight : el.offsetWidth;
		el.style.transitionDuration = "var(--duration-slow)";
		el.style.transitionTimingFunction = "var(--ease-out)";
		el.style.width = `${from}px`;
		void el.offsetWidth;
		el.style.width = `${to}px`;
		if (busy) return;
		const timer = window.setTimeout(() => {
			el.style.width = "";
			el.style.transitionDuration = "";
			el.style.transitionTimingFunction = "";
		}, successHoldMs());
		return () => window.clearTimeout(timer);
	}, [shown, ref, t]);

	return shown;
}

/** What the button shows: its label, or the pending spinner / success ✓ with the label kept for screen readers. */
export function ButtonProgressContent({
	progress,
	children,
}: {
	progress: ButtonProgress;
	children: React.ReactNode;
}) {
	if (progress === "idle") {
		return children;
	}
	return (
		<>
			<span className="sr-only">{children}</span>
			{progress === "pending" ? (
				<LoaderCircleIcon
					aria-hidden="true"
					className="motion-safe:animate-spin"
				/>
			) : (
				<CheckIcon
					aria-hidden="true"
					className="motion-safe:animate-in motion-safe:zoom-in-50 duration-slow ease-out"
				/>
			)}
		</>
	);
}
