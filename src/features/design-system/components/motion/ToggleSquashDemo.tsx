import { MotionPlaceholder, MotionSlot } from "./MotionSlot";

export function ToggleSquashDemo() {
	return (
		<MotionSlot
			title="Toggle squash"
			rule="A two-state control squashes briefly as it flips."
		>
			<MotionPlaceholder />
		</MotionSlot>
	);
}
