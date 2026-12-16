import { MotionPlaceholder, MotionSlot } from "./MotionSlot";

export function MagneticButtonDemo() {
	return (
		<MotionSlot
			title="Magnetic button"
			rule="The page's main primary button leans slightly toward a nearby pointer."
		>
			<MotionPlaceholder />
		</MotionSlot>
	);
}
