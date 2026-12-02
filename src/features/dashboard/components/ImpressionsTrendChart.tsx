import { useTranslation } from "react-i18next";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import i18n from "@/i18n";
import type { Bucket } from "../date-range";
import type { ImpressionsPoint } from "../sample-stats";

type Props = { points: ImpressionsPoint[]; bucket: Bucket };

/** Impressions over the range as an area chart. */
export function ImpressionsTrendChart({ points, bucket }: Props) {
	const { t, i18n: i18nInstance } = useTranslation();
	const rtl = i18n.dir() === "rtl";
	const compact = new Intl.NumberFormat(i18nInstance.language, {
		notation: "compact",
		maximumFractionDigits: 1,
	});
	const dateLabel = new Intl.DateTimeFormat(
		i18nInstance.language,
		bucket === "month"
			? { month: "short", timeZone: "UTC" }
			: { month: "short", day: "numeric", timeZone: "UTC" },
	);
	const data = points.map((point) => ({
		label: dateLabel.format(new Date(`${point.bucketStart}T00:00:00Z`)),
		value: point.impressions,
	}));
	return (
		<ChartContainer
			config={{
				value: {
					label: t("dashboard.panels.impressionsTrend"),
					color: "var(--chart-1)",
				},
			}}
			className="aspect-auto h-64 w-full"
		>
			<AreaChart accessibilityLayer data={data}>
				<CartesianGrid vertical={false} />
				<XAxis
					dataKey="label"
					tickLine={false}
					axisLine={false}
					tickMargin={8}
					minTickGap={24}
					reversed={rtl}
				/>
				<YAxis
					tickLine={false}
					axisLine={false}
					width={44}
					tickFormatter={(value: number) => compact.format(value)}
					orientation={rtl ? "right" : "left"}
				/>
				<ChartTooltip content={<ChartTooltipContent />} />
				<Area
					dataKey="value"
					type="monotone"
					stroke="var(--color-value)"
					fill="var(--color-value)"
					fillOpacity={0.15}
					strokeWidth={2}
				/>
			</AreaChart>
		</ChartContainer>
	);
}
