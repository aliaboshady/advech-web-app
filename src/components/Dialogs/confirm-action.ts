/**
 * What a confirmation's action turned out to be once started. A `request`
 * (the action returned a promise) is waited on while the confirm button shows
 * pending, then its ✓. An `immediate` action, such as discarding unsaved work
 * and leaving, sends nothing, so there is nothing to wait on and no ✓.
 * `ok` / `done` is false when the action returned `false` or threw.
 */
export type ConfirmOutcome =
	| { kind: "immediate"; ok: boolean }
	| { kind: "request"; done: Promise<boolean> };

export function startConfirmAction(action: () => unknown): ConfirmOutcome {
	let result: unknown;
	try {
		result = action();
	} catch {
		return { kind: "immediate", ok: false };
	}
	if (!isPromiseLike(result))
		return { kind: "immediate", ok: result !== false };
	return {
		kind: "request",
		done: Promise.resolve(result).then(
			(value) => value !== false,
			() => false,
		),
	};
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
	return (
		typeof value === "object" &&
		value !== null &&
		typeof (value as PromiseLike<unknown>).then === "function"
	);
}
