import { usePointerEffectsAllowed } from "@/hooks/use-pointer-tracking";
import { useVelocityTilt } from "@/hooks/use-velocity-tilt";
import { MotionSlot } from "./MotionSlot";

export function VelocityTiltDemo() {
	const allowed = usePointerEffectsAllowed();
	const tiltRef = useVelocityTilt<HTMLDivElement>();
	return (
		<MotionSlot
			title="Velocity tilt"
			rule="A showcase card tilts in 3D according to how fast the pointer moves across it."
		>
			<div
				ref={tiltRef}
				className="flex w-56 flex-col gap-1 rounded-lg border border-border bg-background p-4 shadow-sm transition-transform duration-base ease-out will-change-transform data-settling:duration-slow data-settling:ease-spring"
			>
				<p className="text-label-caps text-muted-foreground">Preview</p>
				<p className="text-headline-md text-foreground">Summer sale creative</p>
				<p className="text-body-md text-muted-foreground">
					Showcase surfaces only.
				</p>
			</div>
			<p className="text-body-md text-muted-foreground">
				{allowed
					? "Sweep the pointer across the card, fast then slow."
					: "Off here: touch pointer or reduced motion."}
			</p>
		</MotionSlot>
	);
}
