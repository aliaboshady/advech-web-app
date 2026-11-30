import { ProgressProvider, useProgress } from "@bprogress/react";
import type { ReactNode } from "react";

/**
 * Thin progress bar along the top of the page, shown while routes load and
 * while `useRequest` calls are in flight. Wrap the app once with
 * `TopLoaderProvider`; drive it anywhere below with `useTopLoader()`.
 */
export function TopLoaderProvider({ children }: { children: ReactNode }) {
	return (
		<ProgressProvider
			color="#FF5001"
			height="5px"
			options={{ showSpinner: false, easing: "ease", speed: 200 }}
		>
			{children}
		</ProgressProvider>
	);
}

export function useTopLoader() {
	const { start, stop } = useProgress();
	return { start, done: stop };
}
