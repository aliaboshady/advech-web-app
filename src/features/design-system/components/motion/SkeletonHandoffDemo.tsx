import { useState } from "react";
import DataTable, { type Column } from "@/components/Table/DataTable";
import { Button } from "@/components/ui/button";
import { MotionSlot } from "./MotionSlot";

const columns: Column[] = [
	{ header: () => "Name", value: (item) => item.name },
	{ header: () => "Status", value: (item) => item.status },
	{ header: () => "Budget", value: (item) => item.budget },
];

const items = [
	{ id: "1", name: "Ramadan nights", status: "Active", budget: "12,000 SAR" },
	{ id: "2", name: "Summer launch", status: "In review", budget: "8,500 SAR" },
	{ id: "3", name: "Back to school", status: "Draft", budget: "4,000 SAR" },
];

export function SkeletonHandoffDemo() {
	const [isLoaded, setIsLoaded] = useState(false);
	return (
		<MotionSlot
			title="Skeleton handoff"
			rule="A skeleton fades into the real content in exactly its place, with no layout jump."
		>
			<div className="flex w-full flex-col items-start gap-3">
				<Button variant="outline" onClick={() => setIsLoaded(!isLoaded)}>
					{isLoaded ? "Show loading" : "Load data"}
				</Button>
				<DataTable
					columns={columns}
					items={isLoaded ? items : undefined}
					loading={!isLoaded}
					itemsPerPage={items.length}
				/>
			</div>
		</MotionSlot>
	);
}
