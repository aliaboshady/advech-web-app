import type { ComponentProps } from "react";
import { SELECTED_CHOICE_CLASSES } from "@/components/inputs/ToggleChip";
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
			className={cn(selected && SELECTED_CHOICE_CLASSES, className)}
			{...props}
		/>
	);
}
