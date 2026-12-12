import type { ReactNode } from "react";
import { ToggleChip } from "./ToggleChip";

type Props = {
	selected: boolean;
	onClick: () => void;
	title: ReactNode;
	description?: ReactNode;
};

/** A `ToggleChip` as a grid tile: a name with a line about it under it. */
export function ToggleTile({ selected, onClick, title, description }: Props) {
	return (
		<ToggleChip
			selected={selected}
			onClick={onClick}
			className="w-full items-start justify-start gap-3 rounded-md p-3 text-start [&>svg]:mt-0.5"
		>
			<span className="flex min-w-0 flex-col gap-1">
				<span className="font-medium text-foreground">{title}</span>
				{description ? (
					<span className="text-muted-foreground">{description}</span>
				) : null}
			</span>
		</ToggleChip>
	);
}
