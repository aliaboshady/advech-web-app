import { cn } from "@/lib/utils";

type Props = {
	title: string;
	aside?: React.ReactNode;
	className?: string;
	children: React.ReactNode;
};

/** Flat bordered panel with a title row. */
export function DashboardPanel({ title, aside, className, children }: Props) {
	return (
		<section
			className={cn(
				"flex min-w-0 flex-col gap-stack rounded-xl border border-border bg-card p-4",
				className,
			)}
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h2 className="text-headline-md">{title}</h2>
				{aside}
			</div>
			{children}
		</section>
	);
}
