import { useGetPaginated } from "@/hooks/useGetPaginated";
import { useListSearch } from "@/hooks/useListSearch";
import {
	ADMIN_STATE_ALL,
	AdminStateFilter,
	AdminSummary,
} from "./admin-summary";
import { listAdmins } from "./api/list-admins";
import {
	AdminListPayload,
	DEFAULT_ADMIN_LIST_SORT,
} from "./build-admin-list-query";
import { parseAdminDirectorySearch } from "./list-search";

/** The Admin directory, paged, searched, sorted and filtered by the backend. */
export function useAdminDirectory() {
	const url = useListSearch("/admin/admins", parseAdminDirectorySearch);
	const state: AdminStateFilter = url.search.state ?? ADMIN_STATE_ALL;
	const list = useGetPaginated<AdminListPayload, AdminSummary[]>({
		request: listAdmins,
		list: url,
		requestExtraPayload: () => ({ state }),
		initialSort: DEFAULT_ADMIN_LIST_SORT,
	});
	const setState = (nextState: AdminStateFilter): void => {
		// A filter change can leave the current page past the end of the results.
		url.write({
			state: nextState === ADMIN_STATE_ALL ? undefined : nextState,
			page: undefined,
		});
	};
	return { ...list, state, setState };
}
