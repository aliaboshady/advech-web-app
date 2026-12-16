import { MotionPlaceholder, MotionSlot } from "./MotionSlot";

export function SkeletonHandoffDemo() {
	return (
		<MotionSlot
			title="Skeleton handoff"
			rule="A skeleton fades into the real content in exactly its place, with no layout jump."
		>
			<MotionPlaceholder />
		</MotionSlot>
	);
}
