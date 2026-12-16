import { Check } from "lucide-react";
import type { ComponentProps } from "react";
import { useToggleSquash } from "@/components/toggle-squash";
import { cn } from "@/lib/utils";

/**
 * Soft orange selection shared by every selectable choice (chips, option
 * buttons): tint, orange border, normal text, in both themes.
 */
export const SELECTED_CHOICE_CLASSES =
	"border-primary bg-primary/10 text-foreground hover:bg-primary/15 dark:bg-primary/10 dark:hover:bg-primary/15";

type Props = Omit<ComponentProps<"button">, "type"> & {
	selected: boolean;
};

/**
 * A chip that toggles one option of a group (interests, Zones, presets).
 * Pill by default; pass `rounded-md` for a grid of equal tiles.
 * Selected: soft orange tint, orange border and a check (DESIGN.md "Orange rule").
 */
export function ToggleChip({
	selected,
	className,
	children,
	onClick,
	...props
}: Props) {
	const [squashClass, squash] = useToggleSquash();
	return (
		<button
			type="button"
			aria-pressed={selected}
			className={cn(
				"inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-body-md transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
				selected
					? SELECTED_CHOICE_CLASSES
					: "border-border bg-secondary/50 text-muted-foreground hover:bg-accent hover:text-foreground",
				squashClass,
				className,
			)}
			onClick={(e) => {
				squash();
				onClick?.(e);
			}}
			{...props}
		>
			{selected ? (
				<Check aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
			) : null}
			{children}
		</button>
	);
}
