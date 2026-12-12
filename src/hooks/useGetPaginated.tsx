import { useEffect, useState } from "react";
import { latestOnly } from "@/lib/latest-only";
import {
	DEFAULT_PAGE_SIZE,
	type ListSort,
	type PagedSearch,
} from "@/lib/list-search";
import { pageWithinResults } from "@/lib/page-within-results";
import { BackendResponse, PaginatedPayload, SortType } from "@/types";
import type { ListSearchState } from "./useListSearch";
import useRequest from "./useRequest";
import { useUrlText } from "./useUrlText";

type GetPaginatedArgs<P extends PaginatedPayload, R, S extends PagedSearch> = {
	request: (payload: P) => Promise<BackendResponse<R>>;
	/** Paging, search and sort, as the URL has them. */
	list: ListSearchState<S>;
	requestExtraPayload?: () => Partial<P>;
	/** Sort the list opens on. Defaults to `createdAt`, newest first. */
	initialSort?: ListSort;
};

const DEFAULT_SORT = { sortBy: "createdAt", sortType: "desc" } as const;

export function useGetPaginated<
	P extends PaginatedPayload,
	R,
	S extends PagedSearch = PagedSearch,
>({
	request,
	list,
	requestExtraPayload,
	initialSort = DEFAULT_SORT,
}: GetPaginatedArgs<P, R, S>) {
	const page = list.search.page ?? 1;
	const limit = list.search.limit ?? DEFAULT_PAGE_SIZE;
	const debouncedSearch = list.search.q ?? "";
	const sortBy = list.search.sort ?? initialSort.sortBy;
	const sortType = list.search.order ?? initialSort.sortType;

	const write = (patch: PagedSearch, options?: { replace?: boolean }) =>
		list.write(patch as Partial<S>, options);

	const [search, setSearch] = useUrlText(debouncedSearch, (q) =>
		write({ q: q || undefined, page: undefined }, { replace: true }),
	);

	const [latestRequest] = useState(() => latestOnly(request));
	const {
		request: fetch,
		data,
		isLoading,
		error,
	} = useRequest<P, BackendResponse<R>>(latestRequest);

	const payload = {
		page,
		limit,
		search: debouncedSearch,
		orderBy: sortBy,
		orderType: sortType,
		...requestExtraPayload?.(),
	} as P;

	const refetch = async () => {
		fetch(payload);
	};

	useEffect(() => {
		refetch();
	}, [JSON.stringify(payload)]);

	// A row leaving the list, or an old link, can leave the current page past
	// the end of the results.
	useEffect(() => {
		const next = pageWithinResults(page, data?.meta);
		if (next !== page) {
			write({ page: next }, { replace: true });
		}
	}, [data]);

	return {
		fetch,
		refetch,
		data,
		isLoading,
		error,
		page,
		setPage: (nextPage: number) => write({ page: nextPage }),
		limit,
		setLimit: (nextLimit: number) =>
			write({ limit: nextLimit, page: undefined }),
		search,
		setSearch,
		sortBy,
		sortType,
		setSort: (nextSortBy: string, nextSortType: SortType) =>
			write({ sort: nextSortBy, order: nextSortType }),
		debouncedSearch,
	};
}
