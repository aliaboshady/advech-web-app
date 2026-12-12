import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
	children: ReactNode;
	/** For a bar inside a framed panel rather than the page. */
	className?: string;
};

/**
 * The bar pinned to the bottom of a page. Holds a secondary action and the
 * page's main action, and stays in reach while the page scrolls.
 */
export function StickyActionBar({ children, className }: Props) {
	return (
		<div
			className={cn(
				"sticky bottom-0 z-10 -mx-page -mb-page flex flex-col-reverse justify-between gap-2 border-t border-border bg-background px-page py-3 sm:flex-row sm:items-center",
				className,
			)}
		>
			{children}
		</div>
	);
}
