import { MotionPlaceholder, MotionSlot } from "./MotionSlot";

export function ButtonToProgressDemo() {
	return (
		<MotionSlot
			title="Button to progress"
			rule="A button that sends a request narrows into a pending state, briefly shows a check on success, then returns to its label."
		>
			<MotionPlaceholder />
		</MotionSlot>
	);
}
