import { MotionPlaceholder, MotionSlot } from "./MotionSlot";

export function SearchExpandDemo() {
	return (
		<MotionSlot
			title="Search expand"
			rule="A list's search field widens on focus and shrinks back on blur when empty."
		>
			<MotionPlaceholder />
		</MotionSlot>
	);
}
