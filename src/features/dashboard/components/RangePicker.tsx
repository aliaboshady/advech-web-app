import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { SELECTED_CHOICE_CLASSES } from "@/components/inputs/ToggleChip";
import { cn } from "@/lib/utils";
import { RANGE_PRESETS, type RangePreset } from "../date-range";

/**
 * The four range presets. Each is a link that writes `range` to the URL, so a
 * range can be shared and survives a reload.
 */
export function RangePicker({ range }: { range: RangePreset }) {
	const { t } = useTranslation();
	return (
		<nav
			aria-label={t("dashboard.range.label")}
			className="flex max-w-full flex-wrap gap-1 rounded-lg border border-border bg-card p-1"
		>
			{RANGE_PRESETS.map((preset) => (
				<Link
					key={preset}
					to="/"
					search={{ range: preset }}
					replace
					aria-current={preset === range ? "true" : undefined}
					className={cn(
						"rounded-md border border-transparent px-3 py-1.5 text-body-md whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
						preset === range
							? SELECTED_CHOICE_CLASSES
							: "text-muted-foreground hover:bg-accent hover:text-foreground",
					)}
				>
					{t(`dashboard.range.${preset}`)}
				</Link>
			))}
		</nav>
	);
}
