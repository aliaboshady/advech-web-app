/**
 * Whether a list's search field is wide: while focused, or while it holds a
 * term (a term restored from the URL included). Narrow only when unfocused
 * and empty; a blank term counts as empty.
 */
export function isSearchExpanded({
	focused,
	value,
}: {
	focused: boolean;
	value: string;
}): boolean {
	return focused || value.trim() !== "";
}
