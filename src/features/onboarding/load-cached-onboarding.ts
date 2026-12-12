import type { OnboardingState } from "./types";

type FetchOnboarding = () => Promise<OnboardingState | null>;

type CacheEntry = {
	readonly accessToken: string | null;
	readonly state: OnboardingState;
};

type Request = {
	readonly accessToken: string | null;
	readonly state: Promise<OnboardingState | null>;
};

let cacheEntry: CacheEntry | undefined;
let inFlight: Request | undefined;

/** Drops the cached state so the next read fetches it again. */
export function clearCachedOnboarding(): void {
	cacheEntry = undefined;
	inFlight = undefined;
}

/** Keeps a state the server just returned (a save, or a refetch after Consent). */
export function storeOnboarding(
	accessToken: string | null,
	state: OnboardingState,
): void {
	cacheEntry = { accessToken, state };
	inFlight = undefined;
}

/**
 * Returns the Onboarding state for this access token, the way `me` is cached:
 * fetched again only when the token changed or the cache was cleared.
 * A failed load is not remembered. Callers asking at the same time share one
 * request.
 */
export async function loadCachedOnboarding(
	accessToken: string | null,
	fetchOnboarding: FetchOnboarding,
): Promise<OnboardingState | null> {
	if (cacheEntry !== undefined && cacheEntry.accessToken === accessToken) {
		return cacheEntry.state;
	}
	if (inFlight !== undefined && inFlight.accessToken === accessToken) {
		return inFlight.state;
	}
	const request: Request = { accessToken, state: fetchOnboarding() };
	inFlight = request;
	try {
		const state = await request.state;
		// A clear or a save while this was in flight wins over its answer.
		if (state !== null && inFlight === request) {
			cacheEntry = { accessToken, state };
		}
		return state;
	} finally {
		if (inFlight === request) {
			inFlight = undefined;
		}
	}
}
