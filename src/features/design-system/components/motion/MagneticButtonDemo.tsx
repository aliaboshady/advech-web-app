import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePointerEffectsAllowed } from "@/hooks/use-pointer-tracking";
import { MotionSlot } from "./MotionSlot";

export function MagneticButtonDemo() {
	const allowed = usePointerEffectsAllowed();
	return (
		<MotionSlot
			title="Magnetic button"
			rule="The page's main primary button leans slightly toward a nearby pointer."
		>
			<Button magnetic>
				<PlusIcon aria-hidden="true" />
				New campaign
			</Button>
			<Button variant="outline">Not magnetic</Button>
			<p className="text-body-md text-muted-foreground">
				{allowed
					? "Move the pointer near the primary button."
					: "Off here: touch pointer or reduced motion."}
			</p>
		</MotionSlot>
	);
}
