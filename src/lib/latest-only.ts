/**
 * Wraps a request so that a call overtaken by a newer one answers with the
 * newer result. A slow response can then never replace a newer one on screen.
 */
export function latestOnly<P, R>(request: (payload: P) => Promise<R>) {
	let calls = 0;
	let newest: Promise<R>;
	return (payload: P): Promise<R> => {
		calls += 1;
		const call = calls;
		const own = request(payload);
		const settle = (): Promise<R> => (call === calls ? own : newest);
		newest = own.then(settle, settle);
		return newest;
	};
}
