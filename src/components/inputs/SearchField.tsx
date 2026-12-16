import { SearchIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Dir } from "@/types";
import { isSearchExpanded } from "./search-expand-state";
import TextInput from "./TextInput";

type SearchFieldProps = {
	readonly value: string;
	readonly setValue: (value: string) => void;
	readonly placeholder: string;
	readonly maxLength?: number;
	readonly dir?: Dir | "auto";
};

/**
 * A list's search field: always visible, it widens toward inline-end while
 * focused or holding a term, and shrinks back on blur only when empty.
 * Never wider than its slot, so narrow toolbars don't overflow.
 */
export function SearchField({
	value,
	setValue,
	placeholder,
	maxLength,
	dir,
}: SearchFieldProps) {
	const [focused, setFocused] = useState(false);
	const expanded = isSearchExpanded({ focused, value });
	return (
		<TextInput
			placeholder={placeholder}
			value={value}
			setValue={setValue}
			maxLength={maxLength}
			dir={dir}
			onFocus={() => setFocused(true)}
			onBlur={() => setFocused(false)}
			icon={<SearchIcon size={15} className="text-muted-foreground" />}
			className={cn(
				"w-full transition-[max-width] duration-base ease-out",
				expanded ? "max-w-full" : "max-w-xs",
			)}
		/>
	);
}
