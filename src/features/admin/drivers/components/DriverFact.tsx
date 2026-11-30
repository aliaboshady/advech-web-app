import { formatDate } from "@/lib/utils";

/** A dash for a value the Driver has not given. */
export function displayText(value: string | number | null): string {
	if (value === null) {
		return "—";
	}
	const text = String(value).trim();
	return text.length > 0 ? text : "—";
}

/** A formatted time, or a dash when missing or unreadable. */
export function displayTime(
	value: string | null,
	mode: "dateTime" | "date" = "dateTime",
): string {
	if (value === null) {
		return "—";
	}
	const formatted = formatDate(value, mode);
	if (formatted.length === 0 || formatted === "Invalid DateTime") {
		return "—";
	}
	return formatted;
}

/** One labelled value on the Driver page. */
export function DriverFact({
	label,
	value,
}: {
	readonly label: string;
	readonly value: string;
}) {
	return (
		<dl className="flex min-w-0 flex-col gap-1">
			<dt className="text-body-md text-muted-foreground">{label}</dt>
			<dd className="wrap-break-word text-body-md">{value}</dd>
		</dl>
	);
}
