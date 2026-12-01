import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
	title: ReactNode;
	description?: ReactNode;
	/** Small icon at the end of the header. */
	icon?: ReactNode;
	className?: string;
	children: ReactNode;
};

/**
 * A titled panel of a Campaign step or another form page: headline, one line of description, an
 * optional icon, then its controls stacked. Flat (no shadow), like forms.
 */
export function FormPanel({
	title,
	description,
	icon,
	className,
	children,
}: Props) {
	return (
		<section
			className={cn(
				"flex min-w-0 flex-col gap-stack rounded-xl border border-border bg-card p-5 text-card-foreground",
				className,
			)}
		>
			<header className="flex items-start justify-between gap-3">
				<div className="flex min-w-0 flex-col gap-1">
					<h2 className="text-headline-md">{title}</h2>
					{description ? (
						<p className="text-body-md text-muted-foreground">{description}</p>
					) : null}
				</div>
				{icon ? (
					<span aria-hidden="true" className="text-muted-foreground">
						{icon}
					</span>
				) : null}
			</header>
			{children}
		</section>
	);
}
