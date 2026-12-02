import { SampleBadge, WaitsOn } from "./SampleBadge";

type Props = {
	label: string;
	value: React.ReactNode;
	hint?: string;
	/** Set only for a sample stat: the backend issue it waits on. */
	sampleIssue?: number;
};

/** One number. A sample stat carries the "Sample data" badge; a real one never does. */
export function StatCard({ label, value, hint, sampleIssue }: Props) {
	return (
		<div className="flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-card p-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-label-caps text-muted-foreground">{label}</p>
				{sampleIssue ? <SampleBadge /> : null}
			</div>
			<p className="text-display tabular-nums">{value}</p>
			{hint ? (
				<p className="text-body-md text-muted-foreground">{hint}</p>
			) : null}
			{sampleIssue ? <WaitsOn issue={sampleIssue} /> : null}
		</div>
	);
}
