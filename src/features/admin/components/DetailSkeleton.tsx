import { Skeleton } from "@/components/ui/skeleton";

/**
 * Panel-shaped placeholders that keep the layout of a loading detail page:
 * `FormPanel` chrome, a headline-tall title and `FactGrid`-shaped facts, so
 * the Skeleton handoff (see DESIGN.md) doesn't shift the page. Wrap the
 * content that replaces it in `skeletonHandoff`.
 */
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
					<Skeleton className="h-6.5 w-40" />
					<div className="grid grid-cols-1 gap-stack @md/pageLayout:grid-cols-2 @4xl/pageLayout:grid-cols-3">
						<Skeleton className="h-10.5 w-full" />
						<Skeleton className="h-10.5 w-full" />
					</div>
				</div>
			))}
		</div>
	);
}
