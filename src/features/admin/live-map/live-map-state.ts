import type { ErrorResponse } from "@/types";
import type { LiveDriver } from "./types";

export type LiveMapError = ErrorResponse | "network";

export type LiveMapState =
	| {
			readonly status: "loading";
			readonly drivers: readonly LiveDriver[];
			readonly error: null;
			readonly lastUpdatedAt: null;
			readonly isRefreshing: boolean;
			readonly refreshError: null;
	  }
	| {
			readonly status: "error";
			readonly drivers: readonly LiveDriver[];
			readonly error: LiveMapError;
			readonly lastUpdatedAt: null;
			readonly isRefreshing: false;
			readonly refreshError: null;
	  }
	| {
			readonly status: "ready";
			readonly drivers: readonly LiveDriver[];
			readonly error: null;
			readonly lastUpdatedAt: Date;
			readonly isRefreshing: boolean;
			readonly refreshError: LiveMapError | null;
	  };

export function initialLiveMapState(): LiveMapState {
	return {
		status: "loading",
		drivers: [],
		error: null,
		lastUpdatedAt: null,
		isRefreshing: false,
		refreshError: null,
	};
}

export function startLiveMapFetch(state: LiveMapState): LiveMapState {
	if (state.status === "ready") {
		return {
			...state,
			isRefreshing: true,
		};
	}
	return {
		status: "loading",
		drivers: [],
		error: null,
		lastUpdatedAt: null,
		isRefreshing: false,
		refreshError: null,
	};
}

export function succeedLiveMapFetch(
	drivers: readonly LiveDriver[],
	now: Date,
): LiveMapState {
	return {
		status: "ready",
		drivers,
		error: null,
		lastUpdatedAt: now,
		isRefreshing: false,
		refreshError: null,
	};
}

export function failLiveMapFetch(
	state: LiveMapState,
	error: LiveMapError,
): LiveMapState {
	if (state.status === "ready") {
		return {
			...state,
			isRefreshing: false,
			refreshError: error,
		};
	}
	return {
		status: "error",
		drivers: [],
		error,
		lastUpdatedAt: null,
		isRefreshing: false,
		refreshError: null,
	};
}
