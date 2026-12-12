import { type PagedSearch, parsePagedSearch } from "@/lib/list-search";
import { ADMIN_STATES, type AdminState } from "./admin-summary";
import { DEFAULT_ADMIN_LIST_SORT } from "./build-admin-list-query";

const SORT_KEYS = ["createdAt", "email"];

export type AdminDirectorySearch = PagedSearch & {
	/** Left out for every state. */
	state?: AdminState;
};

export function parseAdminDirectorySearch(
	search: Record<string, unknown>,
): AdminDirectorySearch {
	const parsed: AdminDirectorySearch = parsePagedSearch(search, {
		sortKeys: SORT_KEYS,
		defaultSort: DEFAULT_ADMIN_LIST_SORT,
	});
	const state = ADMIN_STATES.find((value) => value === search.state);
	if (state) {
		parsed.state = state;
	}
	return parsed;
}
