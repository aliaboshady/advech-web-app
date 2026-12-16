import { ButtonToProgressDemo } from "./ButtonToProgressDemo";
import { HoldToConfirmDemo } from "./HoldToConfirmDemo";
import { LiquidHeartDemo } from "./LiquidHeartDemo";
import { MagneticButtonDemo } from "./MagneticButtonDemo";
import { OriginAwareMenuDemo } from "./OriginAwareMenuDemo";
import { SearchExpandDemo } from "./SearchExpandDemo";
import { SkeletonHandoffDemo } from "./SkeletonHandoffDemo";
import { TabPillGlideDemo } from "./TabPillGlideDemo";
import { ToggleSquashDemo } from "./ToggleSquashDemo";
import { VelocityTiltDemo } from "./VelocityTiltDemo";

/** The ten motion patterns of DESIGN.md, one demo slot each. */
export function MotionDemos() {
	return (
		<div className="grid gap-stack md:grid-cols-2">
			<ToggleSquashDemo />
			<HoldToConfirmDemo />
			<MagneticButtonDemo />
			<TabPillGlideDemo />
			<SkeletonHandoffDemo />
			<ButtonToProgressDemo />
			<OriginAwareMenuDemo />
			<SearchExpandDemo />
			<VelocityTiltDemo />
			<LiquidHeartDemo />
		</div>
	);
}
