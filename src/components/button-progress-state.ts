/**
 * Button to progress: the request state a button shows. `idle` shows the
 * label, `pending` the narrowed spinner while the request runs, `success` a
 * brief check before the label comes back. A failure goes straight back to
 * the label: the request's error toast is the only failure signal.
 */
export type ButtonProgress = "idle" | "pending" | "success";

export type ButtonProgressEvent =
	| { type: "start" }
	| { type: "finish"; ok: boolean }
	| { type: "settle" };

export type ButtonProgressStep = {
	state: ButtonProgress;
	/** Send `settle` after this many ms (the success hold). */
	settleAfterMs?: number;
};

export function nextProgress(
	state: ButtonProgress,
	event: ButtonProgressEvent,
	successHoldMs: number,
): ButtonProgressStep {
	switch (event.type) {
		case "start":
			return { state: "pending" };
		case "finish":
			if (state !== "pending") return { state };
			return event.ok
				? { state: "success", settleAfterMs: successHoldMs }
				: { state: "idle" };
		case "settle":
			return { state: state === "success" ? "idle" : state };
	}
}

/**
 * The event a change of the button's `loading` prop sends. `success` is read
 * when loading turns off: without it the request counts as failed, so the
 * button goes straight back to its label with no check.
 */
export function progressEventFor({
	wasLoading,
	loading,
	success = false,
}: {
	wasLoading: boolean;
	loading: boolean;
	success?: boolean;
}): ButtonProgressEvent | null {
	if (loading === wasLoading) return null;
	return loading ? { type: "start" } : { type: "finish", ok: success };
}
