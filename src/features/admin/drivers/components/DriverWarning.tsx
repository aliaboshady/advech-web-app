import { TriangleAlertIcon } from "lucide-react";

/** A warning the Admin should notice before deciding. */
export function DriverWarning({
	children,
}: {
	readonly children: React.ReactNode;
}) {
	return (
		<p className="flex items-start gap-2 rounded-md bg-warning-soft p-3 text-body-md text-warning-soft-foreground">
			<TriangleAlertIcon
				aria-hidden="true"
				className="mt-0.5 size-4 shrink-0"
			/>
			<span>{children}</span>
		</p>
	);
}
