import { useId } from "react";

type Props = {
	readonly title: string;
	readonly description: string;
	readonly children: React.ReactNode;
};

/**
 * Where an Admin decides: a named group under the status, set off by a rule,
 * holding any warnings and the action buttons.
 */
export function ReviewActionArea({ title, description, children }: Props) {
	const titleId = useId();
	return (
		<div
			role="group"
			aria-labelledby={titleId}
			className="flex flex-col gap-stack border-t border-border pt-stack"
		>
			<div className="flex flex-col gap-1">
				<h3 id={titleId} className="text-body-lg font-medium">
					{title}
				</h3>
				<p className="text-body-md text-muted-foreground">{description}</p>
			</div>
			{children}
		</div>
	);
}
