import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
	type GlideBox,
	type GlideDirection,
	glideBox,
	shouldGlide,
} from "./glide-state";

/** Classes the container needs: the indicator is placed against it, behind its items. */
export const GLIDE_CONTAINER_CLASSES = "relative isolate";

/** Marks an element as the item for `key`; spread it on each selectable item. */
export function glideItem(key: string) {
	return { "data-glide-item": key };
}

type Placement = { box: GlideBox; glide: boolean };

export type Glide<T extends HTMLElement> = {
	/** Attach to the container, which gets `GLIDE_CONTAINER_CLASSES`. */
	containerRef: RefObject<T | null>;
	placement: Placement | null;
};

/**
 * Tracks the selected item's place inside a container, for `GlideIndicator`.
 * The first placement and every re-measure (resize, language or direction
 * change) jump; only a change of `selected` glides. `null` hides the indicator.
 *
 * Call it in a component that stays mounted while the selection changes, or
 * the indicator remounts and jumps instead of gliding.
 */
export function useGlide<T extends HTMLElement = HTMLElement>(
	selected: string | null,
): Glide<T> {
	const containerRef = useRef<T>(null);
	const [placement, setPlacement] = useState<Placement | null>(null);
	const placedKey = useRef<string | null | undefined>(undefined);

	useLayoutEffect(() => {
		const container = containerRef.current;
		if (!container) return;
		const item =
			selected == null
				? null
				: container.querySelector<HTMLElement>(
						`[data-glide-item="${CSS.escape(selected)}"]`,
					);

		const measure = () => {
			if (!item || selected == null) {
				placedKey.current = null;
				setPlacement(null);
				return;
			}
			const rect = container.getBoundingClientRect();
			const left = rect.left + container.clientLeft;
			const box = glideBox({
				container: {
					left,
					right: left + container.clientWidth,
					top: rect.top + container.clientTop,
				},
				scroll: { left: container.scrollLeft, top: container.scrollTop },
				item: item.getBoundingClientRect(),
				direction: getComputedStyle(container).direction as GlideDirection,
			});
			const glide = shouldGlide(placedKey.current, selected);
			placedKey.current = selected;
			// An unchanged box keeps the running glide (observers fire on start).
			setPlacement((previous) =>
				previous && !glide && sameBox(previous.box, box)
					? previous
					: { box, glide },
			);
		};

		measure();
		const resize = new ResizeObserver(measure);
		resize.observe(container);
		if (item) resize.observe(item);
		// The language toggle flips `<html dir>` after the re-render.
		const direction = new MutationObserver(measure);
		direction.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["dir", "lang"],
		});
		window.addEventListener("resize", measure);
		return () => {
			resize.disconnect();
			direction.disconnect();
			window.removeEventListener("resize", measure);
		};
	}, [selected]);

	return { containerRef, placement };
}

function sameBox(a: GlideBox, b: GlideBox) {
	return (
		a.insetInlineStart === b.insetInlineStart &&
		a.top === b.top &&
		a.width === b.width &&
		a.height === b.height
	);
}

/**
 * The single highlight that slides to the selected item. Render it inside the
 * container; style its look with `className` (the selected item itself drops
 * its own background so this shows through).
 */
export function GlideIndicator<T extends HTMLElement>({
	glide,
	className,
}: {
	glide: Glide<T>;
	className?: string;
}) {
	const { placement } = glide;
	if (!placement) return null;
	const { box } = placement;
	return (
		<span
			aria-hidden="true"
			data-glide-indicator=""
			className={cn(
				"pointer-events-none absolute -z-10",
				placement.glide
					? "transition-all duration-base ease-out motion-reduce:transition-none"
					: "transition-none",
				className,
			)}
			style={{
				insetInlineStart: box.insetInlineStart,
				top: box.top,
				width: box.width,
				height: box.height,
			}}
		/>
	);
}
