import { parseSearchText } from "@/lib/list-search";

export type ZoneLibrarySearch = { q?: string };

export function parseZoneLibrarySearch(
	search: Record<string, unknown>,
): ZoneLibrarySearch {
	const q = parseSearchText(search.q);
	return q === undefined ? {} : { q };
}
