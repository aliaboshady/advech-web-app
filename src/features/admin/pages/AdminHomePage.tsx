import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import { PageLayout } from "@/components/PageLayout";
import type { AdminAccess } from "@/features/access/admin-access";
import { adminHasNoRoles } from "@/features/access/admin-has-no-roles";
import {
	type AdminHome,
	type QueueCard,
} from "@/features/admin-home/admin-home-data";
import {
	ADMIN_SAMPLE_STATS,
	sampleAdminStats,
} from "@/features/admin-home/admin-sample-stats";
import { DashboardPanel } from "@/features/dashboard/components/DashboardPanel";
import { RangePicker } from "@/features/dashboard/components/RangePicker";
import {
	SampleBadge,
	WaitsOn,
} from "@/features/dashboard/components/SampleBadge";
import { StatCard } from "@/features/dashboard/components/StatCard";
import { TrendChart } from "@/features/dashboard/components/TrendChart";
import { type RangePreset, toDateRange } from "@/features/dashboard/date-range";
import { AdminNoAccess } from "../components/AdminNoAccess";

type Props = {
	access: AdminAccess | null;
	range: RangePreset;
	/** `null` when the review queues could not be loaded. */
	data: AdminHome | null;
	now?: Date;
};

/**
 * Admin home. Pending-review counts are real and link to their queues, shown
 * only for queues this Admin may open. The rest is sample data until the
 * backend supplies it. An Admin with no Roles sees the no-access screen.
 */
export function AdminHomePage({
	access,
	range,
	data,
	now = new Date(),
}: Props) {
	const { t, i18n } = useTranslation();
	if (adminHasNoRoles(access)) {
		return <AdminNoAccess reason="no-roles" />;
	}
	const sample = sampleAdminStats(range, now);
	const { bucket } = toDateRange(range, now);
	const number = new Intl.NumberFormat(i18n.language);

	return (
		<PageLayout
			title={t("admin.home.title")}
			description={t("admin.home.description")}
			actions={<RangePicker range={range} to="/admin" />}
			className="gap-section"
		>
			{data === null ? (
				<LoadErrorState description={t("admin.home.loadError")} />
			) : (
				<div className="grid grid-cols-1 gap-stack @3xl/pageLayout:grid-cols-2">
					{data.queues.map((queue) => (
						<QueueLink key={queue.id} queue={queue} />
					))}
				</div>
			)}

			<div className="grid grid-cols-1 gap-stack @lg/pageLayout:grid-cols-2 @5xl/pageLayout:grid-cols-4">
				<StatCard
					label={t("admin.home.stats.campaignsLive")}
					value={number.format(sample.campaignsLive)}
					hint={t("dashboard.stats.hintNow")}
					sampleIssue={ADMIN_SAMPLE_STATS.campaignsLive.backendIssue}
				/>
				<StatCard
					label={t("admin.home.stats.campaignsWaiting")}
					value={number.format(sample.campaignsWaiting)}
					hint={t("dashboard.stats.hintNow")}
					sampleIssue={ADMIN_SAMPLE_STATS.campaignsWaiting.backendIssue}
				/>
				<StatCard
					label={t("admin.home.stats.screensOnline")}
					value={number.format(sample.screensOnline)}
					hint={t("dashboard.stats.hintNow")}
					sampleIssue={ADMIN_SAMPLE_STATS.screensOnline.backendIssue}
				/>
				<StatCard
					label={t("admin.home.stats.advertisersApproved")}
					value={number.format(sample.advertisersApproved)}
					hint={t(`dashboard.period.${range}`)}
					sampleIssue={ADMIN_SAMPLE_STATS.advertisersApproved.backendIssue}
				/>
			</div>

			<DashboardPanel
				title={t("admin.home.panels.signups")}
				aside={<SampleBadge />}
			>
				<TrendChart
					points={sample.signups}
					bucket={bucket}
					label={t("admin.home.panels.signups")}
				/>
				<WaitsOn issue={ADMIN_SAMPLE_STATS.signupsTrend.backendIssue} />
			</DashboardPanel>
		</PageLayout>
	);
}

const className =
	"flex min-w-0 items-center justify-between gap-4 rounded-xl border border-border bg-card p-6 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50";

/** A large card: the pending count and a link to the queue. Typed per queue. */
function QueueLink({ queue }: { queue: QueueCard }) {
	const { t, i18n } = useTranslation();
	const body = (
		<>
			<span className="flex min-w-0 flex-col gap-2">
				<span className="text-label-caps text-muted-foreground">
					{t(`admin.home.queues.${queue.id}`)}
				</span>
				<span className="text-display tabular-nums">
					{queue.count === null
						? t("dashboard.unavailable")
						: new Intl.NumberFormat(i18n.language).format(queue.count)}
				</span>
				<span className="text-body-md text-muted-foreground">
					{t("admin.home.queues.hint")}
				</span>
			</span>
			<ArrowRightIcon
				aria-hidden="true"
				className="size-5 shrink-0 text-muted-foreground rtl:rotate-180"
			/>
		</>
	);
	return queue.id === "drivers" ? (
		<Link to="/admin/drivers" className={className}>
			{body}
		</Link>
	) : (
		<Link to="/admin/advertisers" className={className}>
			{body}
		</Link>
	);
}
