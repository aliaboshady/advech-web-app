import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="skeleton"
			className={cn(
				"animate-pulse rounded-md bg-muted motion-reduce:animate-none",
				className,
			)}
			{...props}
		/>
	);
}

/**
 * Skeleton handoff (see DESIGN.md): put on the content that replaces a
 * skeleton, so it fades in over `duration-slow` where the skeleton stood.
 * Keyframe animations aren't neutralised by the global reduced-motion rule,
 * hence `motion-safe:`: under reduced motion the content appears at once.
 */
const skeletonHandoff =
	"motion-safe:animate-in motion-safe:fade-in motion-safe:duration-slow motion-safe:ease-out";

export { Skeleton, skeletonHandoff };
