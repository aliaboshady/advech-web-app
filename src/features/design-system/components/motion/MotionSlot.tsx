import type { ReactNode } from "react";

/** Frame for one motion pattern's demo on the design-system page. */
export function MotionSlot({
	title,
	rule,
	children,
}: {
	title: string;
	rule: string;
	children: ReactNode;
}) {
	return (
		<div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
			<div className="flex flex-col gap-1">
				<p className="text-label-caps text-muted-foreground">{title}</p>
				<p className="text-body-md text-muted-foreground">{rule}</p>
			</div>
			<div className="flex min-h-24 flex-wrap items-center gap-3">
				{children}
			</div>
		</div>
	);
}

/** Stand-in until the pattern's ticket builds its demo. */
export function MotionPlaceholder() {
	return <p className="text-muted-foreground">Demo coming soon.</p>;
}
