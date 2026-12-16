export type GlideDirection = "ltr" | "rtl";

/** Where the indicator sits, in its container's logical coordinates (px). */
export type GlideBox = {
	insetInlineStart: number;
	top: number;
	width: number;
	height: number;
};

/**
 * The indicator's box over the selected item. `container` is the container's
 * padding box in viewport coordinates (what absolute children are placed
 * against), `scroll` its scroll offsets, `item` the item's viewport rect.
 */
export function glideBox({
	container,
	scroll,
	item,
	direction,
}: {
	container: { left: number; right: number; top: number };
	scroll: { left: number; top: number };
	item: {
		left: number;
		right: number;
		top: number;
		width: number;
		height: number;
	};
	direction: GlideDirection;
}): GlideBox {
	return {
		insetInlineStart:
			direction === "rtl"
				? container.right - item.right - scroll.left
				: item.left - container.left + scroll.left,
		top: item.top - container.top + scroll.top,
		width: item.width,
		height: item.height,
	};
}

/**
 * Whether moving the indicator to `next` animates. Only a change of selected
 * item glides; the first placement (`previous` undefined: a cold load), a
 * re-measure of the same item, and a return from no selection (`null`) jump.
 */
export function shouldGlide(
	previous: string | null | undefined,
	next: string,
): boolean {
	return previous != null && previous !== next;
}
