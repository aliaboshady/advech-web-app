import { useState } from "react";
import Switch from "@/components/inputs/Switch";
import { ToggleChip } from "@/components/inputs/ToggleChip";
import { Checkbox } from "@/components/ui/checkbox";
import { MotionSlot } from "./MotionSlot";

export function ToggleSquashDemo() {
	const [on, setOn] = useState(false);
	const [chip, setChip] = useState(false);
	return (
		<MotionSlot
			title="Toggle squash"
			rule="A two-state control squashes briefly as it flips."
		>
			<Switch label1="Off" label2="On" value={on} setValue={setOn} />
			<Checkbox aria-label="Squash checkbox" />
			<Checkbox aria-label="Squash checkbox, checked" defaultChecked />
			<ToggleChip selected={chip} onClick={() => setChip((v) => !v)}>
				Chip
			</ToggleChip>
		</MotionSlot>
	);
}
