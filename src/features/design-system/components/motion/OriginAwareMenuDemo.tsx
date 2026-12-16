import { MotionPlaceholder, MotionSlot } from "./MotionSlot";

export function OriginAwareMenuDemo() {
	return (
		<MotionSlot
			title="Origin-aware menu"
			rule="Anything anchored to a trigger grows out of that trigger, not from its own centre."
		>
			<MotionPlaceholder />
		</MotionSlot>
	);
}
