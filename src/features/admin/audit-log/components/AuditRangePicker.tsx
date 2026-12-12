import { CalendarDaysIcon, ChevronDownIcon } from "lucide-react";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	AUDIT_RANGES,
	type AuditLogSearch,
	type AuditRange,
	customRangeIssue,
	DEFAULT_AUDIT_RANGE,
	formatLocalDay,
	parseLocalDay,
} from "../audit-log-search";

type Props = {
	readonly search: AuditLogSearch;
	readonly onChange: (patch: Partial<AuditLogSearch>) => void;
};

/** Last 24 hours (the default), 7 or 30 days, any dates, or a custom range of days. */
export function AuditRangePicker({ search, onChange }: Props) {
	const { t, i18n } = useTranslation();
	const range = search.range ?? DEFAULT_AUDIT_RANGE;
	const [isCustomOpen, setCustomOpen] = useState(false);
	const start = parseLocalDay(search.start);
	const end = parseLocalDay(search.end);
	const dayFormat = new Intl.DateTimeFormat(i18n.language, {
		month: "short",
		day: "numeric",
		year: "numeric",
	});
	const label =
		range === "custom" && start && end
			? dayFormat.formatRange(start, end)
			: t(`admin.auditLog.range.${range}`);
	const pick = (next: string) => {
		const preset = AUDIT_RANGES.find((known) => known === next);
		if (preset === "custom") {
			setCustomOpen(true);
		} else if (preset) {
			onChange({ range: preset === DEFAULT_AUDIT_RANGE ? undefined : preset });
		}
	};
	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button
						type="button"
						variant="outline"
						aria-label={`${t("admin.auditLog.range.label")}: ${label}`}
					>
						<CalendarDaysIcon aria-hidden="true" />
						{label}
						<ChevronDownIcon aria-hidden="true" />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end">
					<DropdownMenuRadioGroup value={range} onValueChange={pick}>
						{AUDIT_RANGES.map((option: AuditRange) => (
							<DropdownMenuRadioItem
								key={option}
								value={option}
								// Custom always opens its dialog, even when already picked.
								onSelect={option === "custom" ? () => pick(option) : undefined}
							>
								{t(`admin.auditLog.range.${option}`)}
							</DropdownMenuRadioItem>
						))}
					</DropdownMenuRadioGroup>
				</DropdownMenuContent>
			</DropdownMenu>
			<CustomRangeDialog
				// Opening again starts from the range in the URL.
				key={isCustomOpen ? "open" : "closed"}
				open={isCustomOpen}
				initial={start && end ? { from: start, to: end } : undefined}
				onClose={() => setCustomOpen(false)}
				onApply={(from, to) => {
					setCustomOpen(false);
					onChange({
						range: "custom",
						start: formatLocalDay(from),
						end: formatLocalDay(to),
					});
				}}
			/>
		</>
	);
}

function CustomRangeDialog({
	open,
	initial,
	onClose,
	onApply,
}: {
	open: boolean;
	initial: DateRange | undefined;
	onClose: () => void;
	onApply: (from: Date, to: Date) => void;
}) {
	const { t } = useTranslation();
	const [picked, setPicked] = useState<DateRange | undefined>(initial);
	const issue = customRangeIssue(picked?.from, picked?.to);
	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				if (!next) {
					onClose();
				}
			}}
		>
			<DialogContent className="sm:max-w-sm">
				<DialogHeader>
					<DialogTitle>{t("admin.auditLog.range.customTitle")}</DialogTitle>
					<DialogDescription>
						{t("admin.auditLog.range.customDescription")}
					</DialogDescription>
				</DialogHeader>
				<div dir="ltr" className="flex justify-center">
					<Calendar
						mode="range"
						selected={picked}
						onSelect={setPicked}
						defaultMonth={picked?.from}
						disabled={{ after: new Date() }}
					/>
				</div>
				{issue === "end-before-start" ? (
					<p
						role="alert"
						className="text-body-md text-destructive-soft-foreground"
					>
						{t("admin.auditLog.range.endBeforeStart")}
					</p>
				) : issue === "incomplete" ? (
					<p className="text-body-md text-muted-foreground">
						{t("admin.auditLog.range.pickBoth")}
					</p>
				) : null}
				<DialogFooter>
					<Button type="button" variant="outline" onClick={onClose}>
						{t("common.cancel")}
					</Button>
					<Button
						type="button"
						disabled={issue !== null}
						onClick={() => {
							if (picked?.from && picked.to && issue === null) {
								onApply(picked.from, picked.to);
							}
						}}
					>
						{t("admin.auditLog.range.apply")}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
