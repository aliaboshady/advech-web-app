import { getAccessToken, getUserIdFromToken } from "@/lib/tokenUtils";

/**
 * Who is signed in, for `loaderDeps`. It keys a route's cached data by account,
 * so one account never sees what was loaded for another.
 */
export function sessionKey(): string | null {
	const token = getAccessToken();
	return token === null ? null : getUserIdFromToken(token);
}
