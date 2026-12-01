import type { ReactNode } from "react";

type Props = {
	children: ReactNode;
};

/**
 * The bar pinned to the bottom of a page. Holds a secondary action and the
 * page's main action, and stays in reach while the page scrolls.
 */
export function StickyActionBar({ children }: Props) {
	return (
		<div className="sticky bottom-0 z-10 -mx-page -mb-page flex flex-col-reverse justify-between gap-2 border-t border-border bg-background px-page py-3 sm:flex-row sm:items-center">
			{children}
		</div>
	);
}
