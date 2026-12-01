import { Skeleton } from "@/components/ui/skeleton";

/** Panel-shaped placeholders that keep the layout of a loading detail page. */
export function DetailSkeleton({
	label,
	panels,
}: {
	readonly label: string;
	readonly panels: number;
}) {
	return (
		<div role="status" aria-busy="true" className="flex flex-col gap-section">
			<span className="sr-only">{label}</span>
			{Array.from({ length: panels }, (_, panel) => (
				<div
					key={panel}
					aria-hidden="true"
					className="flex flex-col gap-stack rounded-xl border border-border bg-card p-5"
				>
					<Skeleton className="h-5 w-40" />
					<div className="grid grid-cols-1 gap-stack @md/pageLayout:grid-cols-2">
						<Skeleton className="h-10 w-full" />
						<Skeleton className="h-10 w-full" />
					</div>
				</div>
			))}
		</div>
	);
}
