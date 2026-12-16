import { MotionPlaceholder, MotionSlot } from "./MotionSlot";

export function HoldToConfirmDemo() {
	return (
		<MotionSlot
			title="Hold to confirm"
			rule="The confirm button of a destructive confirmation fires only after it is held, while it fills; releasing early cancels."
		>
			<MotionPlaceholder />
		</MotionSlot>
	);
}
