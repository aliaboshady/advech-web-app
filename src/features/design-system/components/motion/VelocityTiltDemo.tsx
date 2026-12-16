import { MotionPlaceholder, MotionSlot } from "./MotionSlot";

export function VelocityTiltDemo() {
	return (
		<MotionSlot
			title="Velocity tilt"
			rule="A showcase card tilts in 3D according to how fast the pointer moves across it."
		>
			<MotionPlaceholder />
		</MotionSlot>
	);
}
