import * as React from "react";
import { useTranslation } from "react-i18next";
import {
	type HoldEvent,
	type HoldSource,
	type HoldState,
	holdAction,
	holdFill,
	nextHold,
} from "@/components/hold-confirm-state";
import { DURATION_MS, durationMs } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";
import { Button } from "./button";

type Props = Omit<
	React.ComponentProps<typeof Button>,
	"onClick" | "children" | "asChild"
> & {
	/** The confirm label ("Delete Zone"); the button reads "Hold to delete Zone". */
	label: string;
	/**
	 * Runs once when the hold completes. With `loading` passed, return the
	 * request's promise; a confirm that returns no promise sent no request, so
	 * the hold resets at once instead of waiting for `loading`.
	 */
	onConfirm: () => unknown;
};

const KEY_SOURCES: Record<string, HoldSource> = {
	" ": "Space",
	Enter: "Enter",
};

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * Hold to confirm: fires `onConfirm` only after being held (pointer, or Space
 * or Enter) for `--duration-hold`, while it fills from inline-start. Release,
 * pointer leave, blur or Escape cancels. Escape while holding cancels only the
 * hold: it is caught before an enclosing dialog sees it, so the dialog stays
 * open (a second Escape closes it). Pass `loading`/`success` for Button to
 * progress once it fires; the hold resets when loading ends.
 */
export function HoldToConfirmButton({
	label,
	onConfirm,
	loading,
	success,
	disabled,
	className,
	onKeyDown,
	onKeyUp,
	onPointerDown,
	onPointerUp,
	onPointerLeave,
	onPointerCancel,
	onBlur,
	...props
}: Props) {
	const { t, i18n } = useTranslation();
	const hintId = React.useId();
	const [fill, setFill] = React.useState(0);
	const [holding, setHolding] = React.useState(false);
	const state = React.useRef<HoldState>({ phase: "idle" });
	const holdMs = React.useRef<number>(DURATION_MS.hold);
	const reducedMotion = React.useRef(false);
	const timer = React.useRef<number | undefined>(undefined);
	const frame = React.useRef<number | undefined>(undefined);
	const onConfirmRef = React.useRef(onConfirm);
	onConfirmRef.current = onConfirm;
	const confirmResets = loading === undefined;

	const stopClock = React.useCallback(() => {
		window.clearTimeout(timer.current);
		if (frame.current !== undefined) cancelAnimationFrame(frame.current);
		frame.current = undefined;
	}, []);

	const send = React.useCallback(
		(event: HoldEvent) => {
			const before = state.current;
			const step = nextHold(before, event, holdMs.current);
			state.current = step.state;
			const now = performance.now();
			setFill(holdFill(step.state, now, holdMs.current, reducedMotion.current));
			setHolding(step.state.phase === "holding");
			if (step.state.phase !== "holding") stopClock();
			if (step.state.phase === "holding" && before.phase !== "holding") {
				// Fire on time even with no further input (re-armed briefly if the
				// timer ran a hair early); draw the fill meanwhile.
				const onTimer = () => {
					send({ type: "tick", at: performance.now() });
					if (state.current.phase === "holding") {
						timer.current = window.setTimeout(onTimer, 16);
					}
				};
				timer.current = window.setTimeout(onTimer, holdMs.current);
				const draw = () => {
					setFill(
						holdFill(
							state.current,
							performance.now(),
							holdMs.current,
							reducedMotion.current,
						),
					);
					frame.current = requestAnimationFrame(draw);
				};
				frame.current = requestAnimationFrame(draw);
			}
			if (step.fire) {
				const result = onConfirmRef.current();
				if (confirmResets || !(result instanceof Promise)) {
					send({ type: "reset" });
				}
			}
		},
		[stopClock, confirmResets],
	);

	const press = (source: HoldSource, repeat = false) => {
		if (state.current.phase === "idle") {
			holdMs.current = durationMs("hold");
			reducedMotion.current = window.matchMedia(REDUCED_MOTION).matches;
		}
		send({ type: "press", source, at: performance.now(), repeat });
	};
	const release = (source: HoldSource) =>
		send({ type: "release", source, at: performance.now() });
	const cancel = () => send({ type: "cancel" });

	// While holding: Escape and leaving the window cancel. Escape is caught on
	// window in the capture phase, ahead of Radix's dismiss listener.
	React.useEffect(() => {
		if (!holding) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			event.preventDefault();
			event.stopPropagation();
			send({ type: "cancel" });
		};
		const onWindowBlur = () => send({ type: "cancel" });
		window.addEventListener("keydown", onKey, { capture: true });
		window.addEventListener("blur", onWindowBlur);
		return () => {
			window.removeEventListener("keydown", onKey, { capture: true });
			window.removeEventListener("blur", onWindowBlur);
		};
	}, [holding, send]);

	// Turning disabled mid-hold cancels; a finished request makes it holdable again.
	React.useEffect(() => {
		if (disabled) send({ type: "cancel" });
	}, [disabled, send]);
	const wasLoading = React.useRef(false);
	React.useEffect(() => {
		if (wasLoading.current && !loading) send({ type: "reset" });
		wasLoading.current = Boolean(loading);
	}, [loading, send]);

	React.useEffect(() => stopClock, [stopClock]);

	return (
		<>
			<Button
				type="button"
				loading={loading}
				success={success}
				disabled={disabled}
				aria-describedby={hintId}
				data-holding={holding || undefined}
				className={cn("relative touch-none overflow-hidden", className)}
				onKeyDown={(event) => {
					onKeyDown?.(event);
					const source = KEY_SOURCES[event.key];
					if (!source) return;
					// No native click: only the hold confirms. Key repeats never start
					// a hold (a key still held after a request must not fire again).
					event.preventDefault();
					press(source, event.repeat);
				}}
				onKeyUp={(event) => {
					onKeyUp?.(event);
					const source = KEY_SOURCES[event.key];
					if (!source) return;
					event.preventDefault();
					release(source);
				}}
				onPointerDown={(event) => {
					onPointerDown?.(event);
					if (event.button !== 0) return;
					press("pointer");
				}}
				onPointerUp={(event) => {
					onPointerUp?.(event);
					release("pointer");
				}}
				onPointerLeave={(event) => {
					onPointerLeave?.(event);
					cancel();
				}}
				onPointerCancel={(event) => {
					onPointerCancel?.(event);
					cancel();
				}}
				onBlur={(event) => {
					onBlur?.(event);
					cancel();
				}}
				// A long touch would otherwise open the context menu.
				onContextMenu={(event) => event.preventDefault()}
				{...props}
			>
				<span
					aria-hidden="true"
					data-slot="hold-fill"
					className="pointer-events-none absolute inset-y-0 start-0 bg-current/20"
					style={{ width: `${fill * 100}%` }}
				/>
				<span className="relative">
					{t("common.holdTo", { action: holdAction(label, i18n.language) })}
				</span>
			</Button>
			<span id={hintId} className="sr-only">
				{t("common.holdHint")}
			</span>
		</>
	);
}
