import { useState } from "react";
import { FilterField } from "@/components/FilterField";
import { SearchField } from "@/components/inputs/SearchField";
import { MotionSlot } from "./MotionSlot";

export function SearchExpandDemo() {
	const [empty, setEmpty] = useState("");
	const [restored, setRestored] = useState("Cairo");
	return (
		<MotionSlot
			title="Search expand"
			rule="A list's search field widens on focus and shrinks back on blur when empty."
		>
			<div className="flex w-full flex-col gap-stack">
				<FilterField label="Search (empty)">
					<SearchField
						placeholder="Focus to widen"
						value={empty}
						setValue={setEmpty}
					/>
				</FilterField>
				<FilterField label="Search (term restored from the URL)">
					<SearchField
						placeholder="Clear and blur to narrow"
						value={restored}
						setValue={setRestored}
					/>
				</FilterField>
			</div>
		</MotionSlot>
	);
}
