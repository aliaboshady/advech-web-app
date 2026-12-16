import { MotionPlaceholder, MotionSlot } from "./MotionSlot";

export function TabPillGlideDemo() {
	return (
		<MotionSlot
			title="Tab pill glide"
			rule="Where exactly one item is selected, the highlight slides from the old item to the new one."
		>
			<MotionPlaceholder />
		</MotionSlot>
	);
}
