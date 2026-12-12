import { cn } from "@/lib/utils";

/** The labelled values of one panel: one column, then two or three as room allows. */
export function FactGrid({ children }: { readonly children: React.ReactNode }) {
	return (
		<dl className="grid grid-cols-1 gap-stack @md/pageLayout:grid-cols-2 @4xl/pageLayout:grid-cols-3">
			{children}
		</dl>
	);
}

/** One value under its mono caps label. Goes inside a `FactGrid`. */
export function Fact({
	label,
	value,
	className,
}: {
	readonly label: string;
	readonly value: React.ReactNode;
	readonly className?: string;
}) {
	return (
		<div className={cn("flex min-w-0 flex-col gap-1", className)}>
			<dt className="text-label-caps text-muted-foreground">{label}</dt>
			<dd className="wrap-break-word text-body-md">{value}</dd>
		</div>
	);
}
