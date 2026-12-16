import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import {
	GLIDE_CONTAINER_CLASSES,
	GlideIndicator,
	glideItem,
	useGlide,
} from "@/components/Glide/GlideIndicator";
import { cn } from "@/lib/utils";
import { RANGE_PRESETS, type RangePreset } from "../date-range";

/**
 * The four range presets. Each is a link that writes `range` to the URL, so a
 * range can be shared and survives a reload. The highlight glides to the
 * picked range.
 */
export function RangePicker({
	range,
	to = "/",
}: {
	range: RangePreset;
	/** The dashboard the presets write `range` to. */
	to?: "/" | "/admin";
}) {
	const { t } = useTranslation();
	const glide = useGlide<HTMLElement>(range);
	return (
		<nav
			ref={glide.containerRef}
			aria-label={t("dashboard.range.label")}
			className={cn(
				GLIDE_CONTAINER_CLASSES,
				"flex max-w-full flex-wrap gap-1 rounded-lg border border-border bg-card p-1",
			)}
		>
			<GlideIndicator
				glide={glide}
				className="rounded-md border border-primary bg-primary/10"
			/>
			{RANGE_PRESETS.map((preset) => (
				<RangeLink
					key={preset}
					to={to}
					preset={preset}
					className={cn(
						"rounded-md border border-transparent px-3 py-1.5 text-body-md whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
						preset === range
							? "text-foreground"
							: "text-muted-foreground hover:bg-accent hover:text-foreground",
					)}
					current={preset === range}
				>
					{t(`dashboard.range.${preset}`)}
				</RangeLink>
			))}
		</nav>
	);
}

/** Typed per dashboard, as the Review step's gap links are. */
function RangeLink({
	to,
	preset,
	current,
	className,
	children,
}: {
	to: "/" | "/admin";
	preset: RangePreset;
	current: boolean;
	className: string;
	children: React.ReactNode;
}) {
	const props = {
		search: { range: preset },
		replace: true,
		"aria-current": current ? ("true" as const) : undefined,
		className,
		children,
		...glideItem(preset),
	};
	return to === "/admin" ? (
		<Link to="/admin" {...props} />
	) : (
		<Link to="/" {...props} />
	);
}
