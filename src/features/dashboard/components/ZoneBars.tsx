import { useTranslation } from "react-i18next";
import type { SampleImpressions } from "../sample-stats";

/** Impressions by Zone as labelled bars, longest first. */
export function ZoneBars({ zones }: { zones: SampleImpressions["byZone"] }) {
	const { i18n } = useTranslation();
	const compact = new Intl.NumberFormat(i18n.language, {
		notation: "compact",
		maximumFractionDigits: 1,
	});
	const max = Math.max(...zones.map((zone) => zone.impressions), 1);
	return (
		<ul className="flex flex-col gap-3">
			{zones.map((zone) => (
				<li key={zone.name} className="flex flex-col gap-1">
					<div className="flex justify-between gap-2 text-body-md">
						<span className="truncate">{zone.name}</span>
						<span className="text-muted-foreground tabular-nums">
							{compact.format(zone.impressions)}
						</span>
					</div>
					<div className="h-1.5 rounded-full bg-secondary">
						<div
							className="h-full rounded-full bg-chart-1"
							style={{ width: `${(zone.impressions / max) * 100}%` }}
						/>
					</div>
				</li>
			))}
		</ul>
	);
}
