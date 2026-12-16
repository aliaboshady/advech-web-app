import { Heart } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MotionSlot } from "./MotionSlot";

/**
 * Demo only: no like/favourite action exists in the app yet (see DESIGN.md
 * "Liquid heart"). The filled heart sits in a bottom-anchored, clipped layer
 * whose height springs from empty to full, so it rises like liquid and drains
 * back. Under reduced motion the global rule makes the change instant.
 */
export function LiquidHeartDemo() {
	const [favourite, setFavourite] = useState(false);

	return (
		<MotionSlot
			title="Liquid heart"
			rule="A like/favourite toggle fills with a liquid, springy motion."
		>
			<Button
				type="button"
				variant="ghost"
				size="icon-lg"
				aria-label="Favourite"
				aria-pressed={favourite}
				onClick={() => setFavourite((value) => !value)}
				className="rounded-full"
			>
				<span className="relative size-6">
					<Heart className="absolute inset-0 size-6 text-muted-foreground" />
					<span
						aria-hidden
						className={cn(
							"absolute inset-x-0 bottom-0 overflow-hidden transition-all duration-slow ease-spring",
							favourite ? "h-full" : "h-0",
						)}
					>
						<Heart className="absolute inset-x-0 bottom-0 size-6 fill-primary text-primary" />
					</span>
				</span>
			</Button>
			<p className="text-body-md text-muted-foreground">
				{favourite ? "Favourite" : "Not a favourite"}
			</p>
		</MotionSlot>
	);
}
