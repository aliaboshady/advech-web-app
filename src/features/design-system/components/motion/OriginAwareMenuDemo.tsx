import { useState } from "react";
import Dropdown from "@/components/inputs/Dropdown";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { MotionSlot } from "./MotionSlot";

const ITEMS = [
	{ value: "cairo", label: "Cairo" },
	{ value: "giza", label: "Giza" },
	{ value: "alexandria", label: "Alexandria" },
];

export function OriginAwareMenuDemo() {
	const [city, setCity] = useState("");

	return (
		<MotionSlot
			title="Origin-aware menu"
			rule="Anything anchored to a trigger grows out of that trigger, not from its own centre."
		>
			<div className="w-48">
				<Dropdown
					selected={city}
					setSelected={setCity}
					items={ITEMS}
					placeholder="Dropdown input"
				/>
			</div>

			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button variant="outline">Dropdown menu</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="start" className="w-48">
					<DropdownMenuItem>Edit</DropdownMenuItem>
					<DropdownMenuItem>Duplicate</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>

			<Popover>
				<PopoverTrigger asChild>
					<Button variant="outline">Popover</Button>
				</PopoverTrigger>
				<PopoverContent align="end">
					<PopoverHeader>
						<PopoverTitle>Grows from its trigger</PopoverTitle>
						<PopoverDescription>
							Opens above or below, and the origin follows.
						</PopoverDescription>
					</PopoverHeader>
				</PopoverContent>
			</Popover>

			<TooltipProvider>
				<Tooltip>
					<TooltipTrigger asChild>
						<Button variant="outline">Tooltip</Button>
					</TooltipTrigger>
					<TooltipContent>From the trigger, not its centre</TooltipContent>
				</Tooltip>
			</TooltipProvider>
		</MotionSlot>
	);
}
