import { getUserIdFromToken, isTokenExpired } from "@/lib/tokenUtils";
import { fetchOnboardingState } from "./fetch-onboarding-state";

const ADVERTISER_KEY = "advertiser-session";

/**
 * Asks for the Onboarding state before `me` has answered, when this account was
 * an Advertiser last time. The route gate then shares that request. An expired
 * token is left to `me`, so only one request refreshes it.
 */
export function primeOnboarding(accessToken: string | null): void {
	if (accessToken === null || isTokenExpired(accessToken)) {
		return;
	}
	if (
		localStorage.getItem(ADVERTISER_KEY) !== getUserIdFromToken(accessToken)
	) {
		return;
	}
	// The gate reports a failure; this early call only warms the cache.
	fetchOnboardingState(accessToken).catch(() => {});
}

/** Remembers that this account is an Advertiser, for the next cold load. */
export function rememberAdvertiser(accessToken: string | null): void {
	const userId = accessToken === null ? null : getUserIdFromToken(accessToken);
	if (userId !== null) {
		localStorage.setItem(ADVERTISER_KEY, userId);
	}
}
