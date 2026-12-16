import { Link } from "@tanstack/react-router";
import { ArrowRightIcon, PlusIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import { PageLayout } from "@/components/PageLayout";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/features/campaigns/format-money";
import type { AdvertiserDashboard } from "../advertiser-dashboard-data";
import { DashboardPanel } from "../components/DashboardPanel";
import { RangePicker } from "../components/RangePicker";
import { SampleBadge, WaitsOn } from "../components/SampleBadge";
import { StatCard } from "../components/StatCard";
import { TrendChart } from "../components/TrendChart";
import { ZoneBars } from "../components/ZoneBars";
import { type RangePreset, toDateRange } from "../date-range";
import { SAMPLE_STATS, sampleImpressions } from "../sample-stats";

type Props = {
	range: RangePreset;
	/** `null` when the Campaign and Zone lists could not be loaded. */
	data: AdvertiserDashboard | null;
	now?: Date;
};

/**
 * The Advertiser dashboard. Counts and lists are real, read from the Campaign
 * and Zone lists. Impressions are sample data until the backend records them.
 */
export function DashboardPage({ range, data, now = new Date() }: Props) {
	const { t, i18n } = useTranslation();
	const sample = sampleImpressions(range, now);
	const { bucket } = toDateRange(range, now);
	const compact = new Intl.NumberFormat(i18n.language, {
		notation: "compact",
		maximumFractionDigits: 1,
	});
	const unavailable = t("dashboard.unavailable");

	return (
		<PageLayout
			title={t("sidebar.dashboard")}
			description={t("dashboard.description")}
			actions={
				<>
					<RangePicker range={range} />
					<Button asChild magnetic>
						<Link to="/campaigns/new">
							<PlusIcon aria-hidden="true" />
							{t("campaigns.new.title")}
						</Link>
					</Button>
				</>
			}
			className="gap-section"
		>
			<div className="grid grid-cols-1 gap-stack @lg/pageLayout:grid-cols-2 @5xl/pageLayout:grid-cols-4">
				<StatCard
					label={t("dashboard.stats.totalImpressions")}
					value={compact.format(sample.total)}
					hint={t(`dashboard.period.${range}`)}
					sampleIssue={SAMPLE_STATS.totalImpressions.backendIssue}
				/>
				<StatCard
					label={t("dashboard.stats.liveCampaigns")}
					value={data ? data.liveCampaigns : unavailable}
					hint={t("dashboard.stats.hintNow")}
				/>
				<StatCard
					label={t("dashboard.stats.needsAction")}
					value={data ? data.needsAction.length : unavailable}
					hint={t("dashboard.stats.hintNow")}
				/>
				<StatCard
					label={t("dashboard.stats.zones")}
					value={data ? data.zones : unavailable}
					hint={t("dashboard.stats.hintSaved")}
				/>
			</div>

			<div className="grid grid-cols-1 gap-section @3xl/pageLayout:grid-cols-3">
				<DashboardPanel
					title={t("dashboard.panels.impressionsTrend")}
					aside={<SampleBadge />}
					className="@3xl/pageLayout:col-span-2"
				>
					<TrendChart
						points={sample.series.map((point) => ({
							bucketStart: point.bucketStart,
							value: point.impressions,
						}))}
						bucket={bucket}
						label={t("dashboard.panels.impressionsTrend")}
					/>
					<WaitsOn issue={SAMPLE_STATS.impressionsTrend.backendIssue} />
				</DashboardPanel>
				<DashboardPanel
					title={t("dashboard.panels.impressionsByZone")}
					aside={<SampleBadge />}
				>
					<ZoneBars zones={sample.byZone} />
					<WaitsOn issue={SAMPLE_STATS.impressionsByZone.backendIssue} />
				</DashboardPanel>
			</div>

			<div className="grid grid-cols-1 gap-section @3xl/pageLayout:grid-cols-2">
				<DashboardPanel title={t("dashboard.panels.recentCampaigns")}>
					{data ? (
						<RecentCampaigns recent={data.recent} locale={i18n.language} />
					) : (
						<LoadErrorState description={t("dashboard.loadError")} />
					)}
				</DashboardPanel>
				<DashboardPanel title={t("dashboard.panels.needsAction")}>
					{data ? (
						<NeedsAction items={data.needsAction} />
					) : (
						<LoadErrorState description={t("dashboard.loadError")} />
					)}
				</DashboardPanel>
			</div>
		</PageLayout>
	);
}

function RecentCampaigns({
	recent,
	locale,
}: {
	recent: AdvertiserDashboard["recent"];
	locale: string;
}) {
	const { t } = useTranslation();
	if (recent.length === 0) {
		return (
			<p className="text-body-md text-muted-foreground">
				{t("dashboard.empty.recent")}
			</p>
		);
	}
	return (
		<ul className="flex flex-col divide-y divide-border">
			{recent.map((campaign) => {
				const total = campaign.budget?.total;
				const daily = campaign.budget?.daily;
				return (
					<li
						key={campaign.id}
						className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
					>
						<Link
							to="/campaigns/$id/review"
							params={{ id: campaign.id }}
							className="min-w-36 flex-1 truncate underline-offset-4 outline-none hover:underline focus-visible:underline"
						>
							{campaign.name}
						</Link>
						<span className="text-body-md text-muted-foreground tabular-nums">
							{total
								? daily
									? t("dashboard.budget.totalAndDaily", {
											total: formatMoney(total, locale),
											daily: formatMoney(daily, locale),
										})
									: t("dashboard.budget.total", {
											total: formatMoney(total, locale),
										})
								: t("dashboard.budget.none")}
						</span>
						<StatusBadge kind="campaign" status={campaign.status} />
					</li>
				);
			})}
		</ul>
	);
}

function NeedsAction({ items }: { items: AdvertiserDashboard["needsAction"] }) {
	const { t } = useTranslation();
	if (items.length === 0) {
		return (
			<p className="text-body-md text-muted-foreground">
				{t("dashboard.empty.needsAction")}
			</p>
		);
	}
	return (
		<ul className="flex flex-col gap-2">
			{items.map((item) => (
				<li key={item.id}>
					<ActionLink
						id={item.id}
						step={item.step}
						className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
					>
						<span className="flex min-w-0 flex-col">
							<span className="truncate font-medium">{item.name}</span>
							<span className="text-body-md text-muted-foreground">
								{item.reason.kind === "needsChanges"
									? t("dashboard.reason.needsChanges")
									: t("dashboard.reason.gaps", {
											steps: item.reason.steps
												.map((step) => t(`campaigns.tabs.${step}`))
												.join(", "),
										})}
							</span>
						</span>
						<span className="flex items-center gap-2">
							<StatusBadge kind="campaign" status={item.status} />
							<ArrowRightIcon
								aria-hidden="true"
								className="size-4 text-muted-foreground rtl:rotate-180"
							/>
						</span>
					</ActionLink>
				</li>
			))}
		</ul>
	);
}

/** Links to the page that fixes a Campaign. Typed per page, as on the Review step. */
function ActionLink({
	id,
	step,
	className,
	children,
}: {
	id: string;
	step: AdvertiserDashboard["needsAction"][number]["step"];
	className: string;
	children: React.ReactNode;
}) {
	const props = { params: { id }, className, children };
	switch (step) {
		case "review":
			return <Link to="/campaigns/$id/review" {...props} />;
		case "identity":
			return <Link to="/campaigns/$id/identity" {...props} />;
		case "targeting":
			return <Link to="/campaigns/$id/targeting" {...props} />;
		case "creative":
			return <Link to="/campaigns/$id/creative" {...props} />;
	}
}
