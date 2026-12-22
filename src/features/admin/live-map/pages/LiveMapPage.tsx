import { useRouteContext } from "@tanstack/react-router";
import { RefreshCwIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import NoDataFound from "@/components/NoDataFound";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { Skeleton, skeletonHandoff } from "@/components/ui/skeleton";
import { adminMayOpenPath } from "@/features/access/admin-sidebar";
import { AdminNoAccess } from "@/features/admin/components/AdminNoAccess";
import { resolveErrorMessage } from "@/lib/error-messages";
import { cn, isErrorResponse } from "@/lib/utils";
import { LiveDriverMap } from "../components/LiveDriverMap";
import {
	driverDisplayName,
	LIVE_MAP_PATH,
	partitionLiveDrivers,
} from "../live-map-position";
import type { LiveMapError } from "../live-map-state";
import { type LiveMapController, useLiveMap } from "../use-live-map";

/** Live map of Drivers with an open Scan Session. Hidden, with no request, without `locations:read`. */
export function LiveMapPage() {
	const { me } = useRouteContext({ from: "__root__" });
	if (!adminMayOpenPath(me?.access ?? null, LIVE_MAP_PATH)) {
		return <AdminNoAccess reason="permission-denied" />;
	}
	return <LiveMapScreen />;
}

function LiveMapScreen() {
	const controller = useLiveMap();
	return <LiveMapView controller={controller} />;
}

function describeError(
	error: LiveMapError,
	language: string,
	fallback: string,
): string {
	if (isErrorResponse(error)) {
		return resolveErrorMessage(error, language);
	}
	return fallback;
}

/** The screen for a given state; split from the hook so it can be rendered on its own. */
export function LiveMapView({
	controller,
}: {
	readonly controller: LiveMapController;
}) {
	const { t, i18n } = useTranslation();
	const { state, now, reload } = controller;

	const description =
		state.status === "ready"
			? t("admin.liveMap.driverCount", { count: state.drivers.length })
			: undefined;

	return (
		<PageLayout
			title={t("admin.liveMap.title")}
			description={description}
			actions={
				<Button
					type="button"
					variant="outline"
					onClick={reload}
					disabled={state.status === "loading" || state.isRefreshing}
				>
					<RefreshCwIcon
						aria-hidden="true"
						className={cn(state.isRefreshing && "animate-spin")}
					/>
					{state.isRefreshing
						? t("admin.liveMap.refreshing")
						: t("admin.liveMap.refresh")}
				</Button>
			}
		>
			<LiveMapBody controller={controller} now={now} language={i18n.language} />
		</PageLayout>
	);
}

function LiveMapBody({
	controller,
	now,
	language,
}: {
	readonly controller: LiveMapController;
	readonly now: Date;
	readonly language: string;
}) {
	const { t } = useTranslation();
	const { state, reload } = controller;

	if (state.status === "loading") {
		return (
			<div className="space-y-4">
				<Skeleton className="h-[560px] w-full rounded-xl" />
			</div>
		);
	}

	if (state.status === "error") {
		return (
			<LoadErrorState
				description={describeError(
					state.error,
					language,
					t("admin.liveMap.loadError"),
				)}
				action={
					<Button type="button" variant="outline" onClick={reload}>
						{t("admin.liveMap.retry")}
					</Button>
				}
			/>
		);
	}

	if (state.drivers.length === 0) {
		return (
			<NoDataFound
				title={t("admin.liveMap.emptyTitle")}
				description={t("admin.liveMap.emptyDescription")}
			/>
		);
	}

	const { located, unlocated, staleCount } = partitionLiveDrivers(
		state.drivers,
		now,
	);

	return (
		<div className={cn("space-y-4", skeletonHandoff)}>
			{state.refreshError !== null && (
				<div
					role="alert"
					className="flex items-center justify-between gap-3 rounded-lg border border-warning bg-warning-soft px-4 py-2.5 text-body-md text-warning-soft-foreground"
				>
					<span>{t("admin.liveMap.refreshError")}</span>
					<Button type="button" variant="outline" size="sm" onClick={reload}>
						{t("admin.liveMap.retry")}
					</Button>
				</div>
			)}

			{staleCount > 0 && (
				<div className="flex items-center gap-2 text-body-md text-warning-soft-foreground">
					<span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-label-caps">
						{t("admin.liveMap.staleSummary", { count: staleCount })}
					</span>
				</div>
			)}

			<LiveDriverMap drivers={located} now={now} />

			{unlocated.length > 0 && (
				<section className="rounded-xl border border-border bg-card p-4">
					<h2 className="text-headline-md text-foreground">
						{t("admin.liveMap.noPositionTitle")}
					</h2>
					<p className="mt-1 text-body-md text-muted-foreground">
						{t("admin.liveMap.noPositionDescription")}
					</p>
					<ul className="mt-3 flex flex-wrap gap-2">
						{unlocated.map((driver) => (
							<li
								key={driver.driverProfileId}
								className="rounded-full border border-border bg-muted px-3 py-1 text-body-md text-foreground"
							>
								{driverDisplayName(driver)}
							</li>
						))}
					</ul>
				</section>
			)}
		</div>
	);
}
