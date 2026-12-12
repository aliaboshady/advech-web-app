import { PaginatedPayload, SortType } from "@/types";
import { ADMIN_STATE_ALL, AdminStateFilter } from "./admin-summary";

export const DEFAULT_ADMIN_LIST_SORT = {
	sortBy: "createdAt",
	sortType: "desc",
} as const satisfies { sortBy: string; sortType: SortType };

/** The backend refuses a search outside these lengths. */
export const ADMIN_SEARCH_MIN_LENGTH = 2;
export const ADMIN_SEARCH_MAX_LENGTH = 100;

export type AdminListPayload = PaginatedPayload & {
	readonly state: AdminStateFilter;
};

/** The search that is sent for what was typed; empty when too short to send. */
export function sentAdminSearch(typed: string | undefined): string {
	const search = (typed?.trim() ?? "").slice(0, ADMIN_SEARCH_MAX_LENGTH);
	return search.length >= ADMIN_SEARCH_MIN_LENGTH ? search : "";
}

/** The `admin/admins` query string for one page of the directory. */
export function buildAdminListQuery(
	payload: AdminListPayload,
): URLSearchParams {
	const params = new URLSearchParams();
	params.set("page", String(payload.page));
	params.set("limit", String(payload.limit));
	params.set("sortBy", payload.orderBy ?? DEFAULT_ADMIN_LIST_SORT.sortBy);
	params.set(
		"sortOrder",
		(payload.orderType ?? DEFAULT_ADMIN_LIST_SORT.sortType).toUpperCase(),
	);
	const search = sentAdminSearch(payload.search);
	if (search) {
		params.set("search", search);
	}
	if (payload.state !== ADMIN_STATE_ALL) {
		params.set("state", payload.state);
	}
	return params;
}
