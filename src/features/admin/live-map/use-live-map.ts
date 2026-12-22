import { useCallback, useEffect, useRef, useState } from "react";
import { listLiveDrivers } from "./api/list-live-drivers";
import { REFRESH_INTERVAL_MS } from "./live-map-position";
import {
	failLiveMapFetch,
	initialLiveMapState,
	type LiveMapState,
	startLiveMapFetch,
	succeedLiveMapFetch,
} from "./live-map-state";

export type LiveMapController = {
	readonly state: LiveMapState;
	readonly now: Date;
	readonly reload: () => void;
};

/** Fetches live Drivers immediately and refreshes every 30 seconds. */
export function useLiveMap(): LiveMapController {
	const [state, setState] = useState<LiveMapState>(initialLiveMapState);
	const [now, setNow] = useState<Date>(() => new Date());
	const requestIdRef = useRef(0);

	const fetchDrivers = useCallback(async () => {
		const requestId = requestIdRef.current + 1;
		requestIdRef.current = requestId;
		setState((current) => startLiveMapFetch(current));

		try {
			const response = await listLiveDrivers();
			if (requestIdRef.current !== requestId) {
				return;
			}
			const fetchedAt = new Date();
			setNow(fetchedAt);
			const error = response.error;
			if (error) {
				setState((current) => failLiveMapFetch(current, error));
				return;
			}
			setState(succeedLiveMapFetch(response.data ?? [], fetchedAt));
		} catch {
			if (requestIdRef.current !== requestId) {
				return;
			}
			setState((current) => failLiveMapFetch(current, "network"));
		}
	}, []);

	useEffect(() => {
		void fetchDrivers();
		const intervalId = window.setInterval(() => {
			void fetchDrivers();
		}, REFRESH_INTERVAL_MS);
		return () => {
			requestIdRef.current += 1;
			window.clearInterval(intervalId);
		};
	}, [fetchDrivers]);

	const reload = useCallback(() => {
		void fetchDrivers();
	}, [fetchDrivers]);

	return { state, now, reload };
}
