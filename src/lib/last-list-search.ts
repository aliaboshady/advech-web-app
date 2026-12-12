/**
 * How each list was last shown, so a "back to the list" link can restore it.
 * Held in memory only: a page load starts clean.
 */
const lastSearches = new Map<string, object>();

export type ListPath =
	| "/campaigns"
	| "/zones"
	| "/admin/admins"
	| "/admin/drivers"
	| "/admin/advertisers"
	| "/admin/audit-log";

export function rememberListSearch(path: ListPath, search: object): void {
	lastSearches.set(path, search);
}

export function lastListSearch<S extends object = object>(path: ListPath): S {
	return (lastSearches.get(path) ?? {}) as S;
}

export function forgetListSearches(): void {
	lastSearches.clear();
}
