import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<typeof Button>, "variant"> & {
	selected: boolean;
};

/**
 * A button that picks one option (or toggles one). Selected uses the soft
 * orange selection style (tint, orange border); see DESIGN.md "Orange rule".
 */
export function ChoiceButton({ selected, className, ...props }: Props) {
	return (
		<Button
			type="button"
			variant="outline"
			aria-pressed={selected}
			className={cn(selected && SELECTED_CLASSES, className)}
			{...props}
		/>
	);
}

/** Soft orange selection: tint, orange border, normal text. Both themes. */
export const SELECTED_CLASSES =
	"border-primary bg-primary/10 text-foreground hover:bg-primary/15 dark:bg-primary/10 dark:hover:bg-primary/15 aria-expanded:bg-primary/15";
