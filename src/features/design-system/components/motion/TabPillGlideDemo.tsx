import { useState } from "react";
import {
	GLIDE_CONTAINER_CLASSES,
	GlideIndicator,
	glideItem,
	useGlide,
} from "@/components/Glide/GlideIndicator";
import { cn } from "@/lib/utils";
import { MotionSlot } from "./MotionSlot";

const OPTIONS = ["Today", "7 days", "30 days", "90 days"];

export function TabPillGlideDemo() {
	const [selected, setSelected] = useState(OPTIONS[1]);
	const glide = useGlide<HTMLDivElement>(selected);
	return (
		<MotionSlot
			title="Tab pill glide"
			rule="Where exactly one item is selected, the highlight slides from the old item to the new one."
		>
			<div
				ref={glide.containerRef}
				className={cn(
					GLIDE_CONTAINER_CLASSES,
					"flex flex-wrap gap-1 rounded-lg border border-border bg-card p-1",
				)}
			>
				<GlideIndicator
					glide={glide}
					className="rounded-md border border-primary bg-primary/10"
				/>
				{OPTIONS.map((option) => (
					<button
						key={option}
						type="button"
						aria-pressed={option === selected}
						onClick={() => setSelected(option)}
						className={cn(
							"cursor-pointer rounded-md border border-transparent px-3 py-1.5 text-body-md whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
							option === selected
								? "text-foreground"
								: "text-muted-foreground hover:bg-accent hover:text-foreground",
						)}
						{...glideItem(option)}
					>
						{option}
					</button>
				))}
			</div>
		</MotionSlot>
	);
}
