import { useRouter, useSearch } from "@tanstack/react-router";
import { useEffect } from "react";
import { type ListPath, rememberListSearch } from "@/lib/last-list-search";

export type ListSearchState<S> = {
	/** The list's view, as the URL has it. */
	search: S;
	/**
	 * Changes part of the view. It adds a history entry, so Back undoes it,
	 * unless `replace` is set. An `undefined` value returns to the default.
	 */
	write: (patch: Partial<S>, options?: { replace?: boolean }) => void;
};

/** A list page's filters, search, sort and paging, kept in its URL. */
export function useListSearch<S extends object>(
	path: ListPath,
	parse: (search: Record<string, unknown>) => S,
): ListSearchState<S> {
	const router = useRouter();
	const search = parse(useSearch({ strict: false }));
	const isOnList = () =>
		router.latestLocation.pathname.replace(/\/$/, "") === path;

	useEffect(() => {
		if (isOnList()) {
			rememberListSearch(path, search);
		}
	});

	const write: ListSearchState<S>["write"] = (patch, options) => {
		// A late write (a search still settling) must not pull the user back.
		if (!isOnList()) {
			return;
		}
		const current = parse(
			router.latestLocation.search as Record<string, unknown>,
		);
		const next = parse({ ...current, ...patch } as Record<string, unknown>);
		if (JSON.stringify(next) === JSON.stringify(current)) {
			return;
		}
		void router.navigate({
			to: path,
			search: next as never,
			replace: options?.replace,
			resetScroll: false,
		});
	};

	return { search, write };
}
