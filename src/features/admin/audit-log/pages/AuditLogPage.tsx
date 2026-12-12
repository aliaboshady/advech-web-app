import { useRouteContext } from "@tanstack/react-router";
import { DownloadIcon, LoaderCircleIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import NoDataFound from "@/components/NoDataFound";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { adminMayOpenPath } from "@/features/access/admin-sidebar";
import { AdminNoAccess } from "@/features/admin/components/AdminNoAccess";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import type { Translate } from "../audit-changes";
import type { AuditLogError } from "../audit-log-state";
import { AuditCategoryTabs } from "../components/AuditCategoryTabs";
import { AuditRangePicker } from "../components/AuditRangePicker";
import {
	AuditTimeline,
	AuditTimelineSkeleton,
} from "../components/AuditTimeline";
import { type AuditLog, useAuditLog } from "../use-audit-log";

const AUDIT_LOG_PATH = "/admin/audit-log";

/** What Admins did, newest first. Hidden, with no request, without `audit:read`. */
export function AuditLogPage() {
	const { me } = useRouteContext({ from: "__root__" });
	if (!adminMayOpenPath(me?.access ?? null, AUDIT_LOG_PATH)) {
		return <AdminNoAccess reason="permission-denied" />;
	}
	return <AuditLogScreen />;
}

function AuditLogScreen() {
	const log = useAuditLog();
	return <AuditLogView log={log} now={new Date()} />;
}

/** The screen for a given state; split from the hook so it can be rendered on its own. */
export function AuditLogView({ log, now }: { log: AuditLog; now: Date }) {
	const { t, i18n } = useTranslation();
	const translate: Translate = (key, options) =>
		t(key as never, options as never) as unknown as string;
	const { state } = log;
	const total = state.meta?.total;
	return (
		<PageLayout
			title={t("admin.auditLog.title")}
			description={
				total === undefined
					? undefined
					: t("admin.auditLog.eventCount", { count: total })
			}
			actions={
				<>
					<AuditRangePicker search={log.search} onChange={log.setFilters} />
					<Button
						type="button"
						onClick={log.exportCsv}
						disabled={log.isExporting || state.query === null}
						aria-busy={log.isExporting}
					>
						{log.isExporting ? (
							<LoaderCircleIcon aria-hidden="true" className="animate-spin" />
						) : (
							<DownloadIcon aria-hidden="true" />
						)}
						{log.isExporting
							? t("admin.auditLog.export.preparing")
							: t("admin.auditLog.export.button")}
					</Button>
				</>
			}
		>
			<AuditCategoryTabs
				category={log.search.category}
				onChange={(category) => log.setFilters({ category })}
			>
				<TimelineBody
					log={log}
					now={now}
					translate={translate}
					language={i18n.language}
				/>
			</AuditCategoryTabs>
		</PageLayout>
	);
}

function TimelineBody({
	log,
	now,
	translate,
	language,
}: {
	log: AuditLog;
	now: Date;
	translate: Translate;
	language: string;
}) {
	const { t } = useTranslation();
	const { state } = log;
	if (state.status === "idle" || state.status === "loading") {
		return <AuditTimelineSkeleton />;
	}
	if (state.status === "error") {
		return (
			<LoadErrorState
				description={describeError(
					state.error,
					language,
					t("admin.auditLog.loadError"),
				)}
				action={
					<Button type="button" variant="outline" onClick={log.reload}>
						{t("admin.auditLog.retry")}
					</Button>
				}
			/>
		);
	}
	if (state.events.length === 0) {
		const isWholeLog =
			log.search.range === "any" && log.search.category === undefined;
		return isWholeLog ? (
			<NoDataFound
				title={t("admin.auditLog.empty.title")}
				description={t("admin.auditLog.empty.description")}
			/>
		) : (
			<NoDataFound
				title={t("admin.auditLog.noMatch.title")}
				description={t("admin.auditLog.noMatch.description")}
				action={
					log.search.range === "any" ? undefined : (
						<Button
							type="button"
							variant="outline"
							onClick={() => log.setFilters({ range: "any" })}
						>
							{t("admin.auditLog.noMatch.showAnyDates")}
						</Button>
					)
				}
			/>
		);
	}
	const isLoadingMore = state.status === "loadingMore";
	return (
		<div className="flex flex-col gap-section">
			<AuditTimeline events={state.events} now={now} translate={translate} />
			{log.hasMore ? (
				<div className="flex justify-center">
					<Button
						type="button"
						variant="outline"
						onClick={log.loadMore}
						disabled={isLoadingMore}
						aria-busy={isLoadingMore}
					>
						{isLoadingMore ? (
							<LoaderCircleIcon aria-hidden="true" className="animate-spin" />
						) : null}
						{t("admin.auditLog.loadMore")}
					</Button>
				</div>
			) : null}
		</div>
	);
}

function describeError(
	error: AuditLogError | null,
	language: string,
	fallback: string,
): string {
	return error !== null && isErrorResponse(error)
		? resolveErrorMessage(error, language)
		: fallback;
}
