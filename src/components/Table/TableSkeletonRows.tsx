import { twMerge } from "tailwind-merge";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

type Props = {
	/** Data columns, or their cell classes so each placeholder cell matches its column. */
	columns: number | ReadonlyArray<string | undefined>;
	rows?: number;
	/** Leading checkbox column, as in `DataTable` with `selection`. */
	selection?: boolean;
	/** Trailing row-menu column, as in `DataTable` with `dropdownActions`. */
	actions?: boolean;
};

/**
 * Placeholder table rows that keep the layout of the rows they stand in for:
 * same row height and cell padding as `DataTable`'s rows, so the Skeleton
 * handoff (see DESIGN.md) doesn't shift the table.
 */
export function TableSkeletonRows({
	columns,
	rows = 5,
	selection,
	actions,
}: Props) {
	const cellClassNames =
		typeof columns === "number"
			? Array.from({ length: columns }, () => undefined)
			: columns;
	return Array.from({ length: rows }, (_, row) => (
		<TableRow
			key={row}
			aria-hidden="true"
			className="border-border/60 hover:bg-transparent"
		>
			{selection && (
				<TableCell className="w-10 h-10 ps-2! text-center">
					<Skeleton className="mx-auto size-4" />
				</TableCell>
			)}
			{cellClassNames.map((cellClassName, column) => (
				<TableCell key={column} className={twMerge("h-14 ps-5", cellClassName)}>
					<Skeleton className="h-4 w-full max-w-40" />
				</TableCell>
			))}
			{actions && (
				<TableCell>
					<Skeleton className="size-9" />
				</TableCell>
			)}
		</TableRow>
	));
}
