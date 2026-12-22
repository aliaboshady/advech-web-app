import { useRouteContext } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import NoDataFound from "@/components/NoDataFound";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton, skeletonHandoff } from "@/components/ui/skeleton";
import { adminMayOpenPath } from "@/features/access/admin-sidebar";
import { AdminNoAccess } from "@/features/admin/components/AdminNoAccess";
import { resolveErrorMessage } from "@/lib/error-messages";
import { cn, isErrorResponse } from "@/lib/utils";
import { PastRouteMap, sessionStrokeColor } from "../components/PastRouteMap";
import {
	driverOptionLabel,
	extractDrawableSegments,
	formatCairoTime,
	PAST_ROUTES_PATH,
	sessionEndReasonKey,
} from "../past-routes-logic";
import type { PastRoutesError } from "../past-routes-state";
import type { DriverScanSession } from "../types";
import { type PastRoutesController, usePastRoutes } from "../use-past-routes";

/** Past routes for a Driver on a Cairo calendar day. Hidden, with no request, without `locations:read`. */
export function PastRoutesPage() {
	const { me } = useRouteContext({ from: "__root__" });
	if (!adminMayOpenPath(me?.access ?? null, PAST_ROUTES_PATH)) {
		return <AdminNoAccess reason="permission-denied" />;
	}
	return <PastRoutesScreen />;
}

function PastRoutesScreen() {
	const controller = usePastRoutes();
	return <PastRoutesView controller={controller} />;
}

function describeError(
	error: PastRoutesError,
	language: string,
	fallback: string,
): string {
	if (isErrorResponse(error)) {
		return resolveErrorMessage(error, language);
	}
	return fallback;
}

/** The screen for a given controller state; split from the hook so it can be rendered on its own. */
export function PastRoutesView({
	controller,
}: {
	readonly controller: PastRoutesController;
}) {
	const { t, i18n } = useTranslation();

	return (
		<PageLayout
			title={t("admin.pastRoutes.title")}
			description={t("admin.pastRoutes.description")}
		>
			<div className="space-y-4">
				<PastRoutesFilters controller={controller} />
				<PastRoutesBody controller={controller} language={i18n.language} />
			</div>
		</PageLayout>
	);
}

function PastRoutesFilters({
	controller,
}: {
	readonly controller: PastRoutesController;
}) {
	const { t } = useTranslation();
	const {
		drivers,
		driversLoading,
		driversUnavailable,
		driverProfileId,
		date,
		setDriverProfileId,
		setDate,
	} = controller;

	return (
		<div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
			<div className="space-y-1.5">
				<label
					htmlFor="past-routes-driver"
					className="block text-label-caps text-muted-foreground"
				>
					{t("admin.pastRoutes.driverLabel")}
				</label>
				{driversUnavailable ? (
					<Input
						id="past-routes-driver"
						type="text"
						value={driverProfileId}
						onChange={(e) => setDriverProfileId(e.target.value)}
						placeholder={t("admin.pastRoutes.driverIdPlaceholder")}
					/>
				) : (
					<select
						id="past-routes-driver"
						value={driverProfileId}
						onChange={(e) => setDriverProfileId(e.target.value)}
						disabled={driversLoading}
						className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-body-md text-foreground shadow-xs focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
					>
						<option value="">
							{driversLoading
								? t("admin.pastRoutes.loadingDrivers")
								: t("admin.pastRoutes.selectDriverPlaceholder")}
						</option>
						{drivers.map((driver) => (
							<option key={driver.id} value={driver.id}>
								{driverOptionLabel(driver)}
							</option>
						))}
					</select>
				)}
			</div>

			<div className="space-y-1.5">
				<label
					htmlFor="past-routes-date"
					className="block text-label-caps text-muted-foreground"
				>
					{t("admin.pastRoutes.dateLabel")}
				</label>
				<Input
					id="past-routes-date"
					type="date"
					value={date}
					onChange={(e) => setDate(e.target.value)}
				/>
			</div>
		</div>
	);
}

function PastRoutesBody({
	controller,
	language,
}: {
	readonly controller: PastRoutesController;
	readonly language: string;
}) {
	const { t } = useTranslation();
	const { state, selectedSessionId, setSelectedSessionId, reload } = controller;

	if (state.status === "idle") {
		return (
			<NoDataFound
				title={t("admin.pastRoutes.idleTitle")}
				description={t("admin.pastRoutes.idleDescription")}
			/>
		);
	}

	if (state.status === "loading") {
		return (
			<div className="space-y-4">
				<Skeleton className="h-[520px] w-full rounded-xl" />
			</div>
		);
	}

	if (state.status === "error") {
		return (
			<LoadErrorState
				description={describeError(
					state.error,
					language,
					t("admin.pastRoutes.loadError"),
				)}
				action={
					<Button type="button" variant="outline" onClick={reload}>
						{t("admin.pastRoutes.retry")}
					</Button>
				}
			/>
		);
	}

	const { sessions, date } = state.data;
	if (sessions.length === 0) {
		return (
			<NoDataFound
				title={t("admin.pastRoutes.emptyTitle")}
				description={t("admin.pastRoutes.emptyDescription", { date })}
			/>
		);
	}

	const segments = extractDrawableSegments(sessions, selectedSessionId);

	return (
		<div className={cn("grid gap-4 lg:grid-cols-[320px_1fr]", skeletonHandoff)}>
			<section className="space-y-2 rounded-xl border border-border bg-card p-3">
				<div className="flex items-center justify-between px-1">
					<h2 className="text-headline-md text-foreground">
						{t("admin.pastRoutes.sessionsHeading", { count: sessions.length })}
					</h2>
					{selectedSessionId !== null && (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => setSelectedSessionId(null)}
						>
							{t("admin.pastRoutes.showAllSessions")}
						</Button>
					)}
				</div>
				<ul className="space-y-2">
					{sessions.map((session, index) => (
						<SessionListItem
							key={session.id}
							session={session}
							index={index}
							isSelected={selectedSessionId === session.id}
							language={language}
							onToggle={() =>
								setSelectedSessionId(
									selectedSessionId === session.id ? null : session.id,
								)
							}
						/>
					))}
				</ul>
			</section>

			<PastRouteMap segments={segments} />
		</div>
	);
}

function SessionListItem({
	session,
	index,
	isSelected,
	language,
	onToggle,
}: {
	readonly session: DriverScanSession;
	readonly index: number;
	readonly isSelected: boolean;
	readonly language: string;
	readonly onToggle: () => void;
}) {
	const { t } = useTranslation();
	const startLabel = formatCairoTime(session.startedAt, language);
	const endLabel = session.endedAt
		? formatCairoTime(session.endedAt, language)
		: t("admin.pastRoutes.ongoing");
	const reasonLabel = t(sessionEndReasonKey(session));
	const segmentCount = session.route.segments.filter(
		(s) => s.points.length > 0,
	).length;

	return (
		<li>
			<button
				type="button"
				onClick={onToggle}
				className={cn(
					"w-full rounded-lg border p-3 text-start transition-colors",
					isSelected
						? "border-primary bg-primary/5"
						: "border-border bg-background hover:bg-muted/50",
				)}
			>
				<div className="flex items-center justify-between gap-2">
					<span className="flex items-center gap-2 text-body-md font-semibold text-foreground tabular-nums">
						<span
							aria-hidden="true"
							className="size-2.5 shrink-0 rounded-full"
							style={{ backgroundColor: sessionStrokeColor(index) }}
						/>
						{startLabel} – {endLabel}
					</span>
					<span className="rounded-full bg-muted px-2 py-0.5 text-label-caps text-muted-foreground">
						{reasonLabel}
					</span>
				</div>
				<p className="mt-1 text-body-sm text-muted-foreground tabular-nums">
					{t("admin.pastRoutes.segmentCount", { count: segmentCount })}
				</p>
			</button>
		</li>
	);
}
