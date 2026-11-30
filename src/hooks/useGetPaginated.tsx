import { DependencyList, useEffect, useState } from "react";
import { BackendResponse, PaginatedPayload, SortType } from "@/types";
import { useDebounce } from "./useDebounce";
import useRequest from "./useRequest";

type GetPaginatedArgs<P extends PaginatedPayload, R> = {
	request: (payload: P) => Promise<BackendResponse<R>>;
	delay?: number;
	dependencies?: DependencyList;
	requestExtraPayload?: () => Partial<P>;
	/** Sort the list opens on. Defaults to `createdAt`, newest first. */
	initialSort?: { readonly sortBy: string; readonly sortType: SortType };
};

const DEFAULT_SORT = { sortBy: "createdAt", sortType: "desc" } as const;

export function useGetPaginated<P extends PaginatedPayload, R>({
	request,
	dependencies = [],
	delay = 500,
	requestExtraPayload,
	initialSort = DEFAULT_SORT,
}: GetPaginatedArgs<P, R>) {
	const [page, setPage] = useState(1);
	const [limit, setLimitValue] = useState(10);
	const [search, setSearch] = useState<string>("");
	const [sortBy, setSortBy] = useState<string>(initialSort.sortBy);
	const [sortType, setSortType] = useState<SortType>(initialSort.sortType);
	const [debouncedSearch, setDebouncedSearch] = useState<string>(search);

	const {
		request: fetch,
		data,
		isLoading,
		error,
	} = useRequest<P, BackendResponse<R>>(request);

	const refetch = async () => {
		fetch({
			page,
			limit,
			search: debouncedSearch,
			orderBy: sortBy,
			orderType: sortType,
			...requestExtraPayload?.(),
		} as P);
	};

	const setLimit = (nextLimit: number) => {
		setLimitValue(nextLimit);
		setPage(1);
	};

	useEffect(() => {
		refetch();
	}, [page, limit, debouncedSearch, sortBy, sortType, ...dependencies]);

	useDebounce(
		() => {
			if (search !== debouncedSearch) {
				setPage(1);
			}
			setDebouncedSearch(search);
		},
		delay,
		[search],
	);

	return {
		fetch,
		refetch,
		data,
		isLoading,
		error,
		page,
		setPage,
		limit,
		setLimit,
		search,
		setSearch,
		sortBy,
		setSortBy,
		sortType,
		setSortType,
		debouncedSearch,
	};
}
