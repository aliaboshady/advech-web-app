import { cn } from "@/lib/utils";

type Props = {
	label: string;
	className?: string;
	children: React.ReactNode;
};

/** One filter of a list toolbar, named by a mono caps label above it. */
export function FilterField({ label, className, children }: Props) {
	return (
		<fieldset className={cn("flex min-w-0 flex-col", className)}>
			<legend className="text-label-caps mb-1.5 text-muted-foreground">
				{label}
			</legend>
			{children}
		</fieldset>
	);
}
