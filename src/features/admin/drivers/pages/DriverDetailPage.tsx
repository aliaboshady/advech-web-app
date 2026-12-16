import { Link, useRouteContext } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LeaveUnsavedGuard } from "@/components/Dialogs/LeaveUnsavedGuard";
import { LoadErrorState } from "@/components/LoadErrorState";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { skeletonHandoff } from "@/components/ui/skeleton";
import { isPermissionDenied } from "@/features/access/is-permission-denied";
import { resolveErrorMessage } from "@/lib/error-messages";
import { lastListSearch } from "@/lib/last-list-search";
import { cn, isErrorResponse } from "@/lib/utils";
import { DetailSkeleton } from "../../components/DetailSkeleton";
import { DriverActionButtons } from "../components/DriverActionButtons";
import { DriverDetailFacts } from "../components/DriverDetailFacts";
import { DriverDocumentList } from "../components/DriverDocumentList";
import { DriverReviewHistory } from "../components/DriverReviewHistory";
import { DriverDetail } from "../driver-detail";
import { driverReviewRules } from "../driver-review-rules";
import { useDriverActions } from "../use-driver-actions";
import { DriverDetailError, useDriverDetail } from "../use-driver-detail";
import { useReviewDraft } from "../use-review-draft";

type DriverDetailPageProps = {
	readonly driverId: string;
};

function describeLoadError(
	error: DriverDetailError,
	language: string,
	fallback: string,
	notFound: string,
): string | null {
	if (error === undefined) {
		return null;
	}
	if (!isErrorResponse(error)) {
		return fallback;
	}
	if (isPermissionDenied(error)) {
		return null;
	}
	if (error.code === "DRIVER_NOT_FOUND") {
		return notFound;
	}
	return resolveErrorMessage(error, language);
}

function driverName(driver: DriverDetail): string | null {
	const parts = [driver.personal.firstName, driver.personal.lastName].filter(
		(part): part is string => part !== null && part.trim().length > 0,
	);
	return parts.length > 0 ? parts.join(" ") : null;
}

/** One Driver, judged from the review queue. */
export function DriverDetailPage({ driverId }: DriverDetailPageProps) {
	const { t, i18n } = useTranslation();
	const { me } = useRouteContext({ from: "__root__" });
	const detail = useDriverDetail(driverId);
	const reloadAfterStale = async (): Promise<void> => {
		await detail.reload().catch(() => undefined);
	};
	const review = useReviewDraft({
		driverId,
		latestReviewId: detail.driver?.latestReviewId ?? null,
		onUpdated: detail.setDriver,
		reload: detail.reload,
	});
	const driverActions = useDriverActions({
		driverId,
		onUpdated: detail.setDriver,
		onStale: reloadAfterStale,
	});
	const loadError = describeLoadError(
		detail.error,
		i18n.language,
		t("admin.drivers.detail.loadError"),
		t("admin.drivers.detail.notFound"),
	);
	const title =
		(detail.driver && driverName(detail.driver)) ??
		t("admin.drivers.detail.title");
	const rules = detail.driver
		? driverReviewRules(detail.driver, me?.access ?? null, review.draft)
		: null;
	return (
		<PageLayout
			breadcrumbs={[
				{
					label: t("admin.drivers.title"),
					link: "/admin/drivers",
					search: lastListSearch("/admin/drivers"),
				},
				{ label: title },
			]}
			title={title}
			description={
				detail.driver || detail.isLoading
					? t("admin.drivers.detail.description")
					: undefined
			}
			className="gap-section"
		>
			{detail.driver === null && detail.isLoading ? (
				<DetailSkeleton label={t("admin.drivers.detail.loading")} panels={5} />
			) : null}
			{detail.driver === null && loadError ? (
				<LoadErrorState
					description={loadError}
					action={
						<Button asChild variant="secondary">
							<Link
								to="/admin/drivers"
								search={lastListSearch("/admin/drivers")}
							>
								<ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
								{t("admin.drivers.detail.backToQueue")}
							</Link>
						</Button>
					}
				/>
			) : null}
			{detail.driver && rules ? (
				<div className={cn("flex flex-col gap-section", skeletonHandoff)}>
					<DriverDetailFacts
						driver={detail.driver}
						consentNotice={rules.consentNotice}
						actions={
							<DriverActionButtons
								offers={rules.actions}
								optionalDocumentPending={rules.optionalDocumentPending}
								consentNotice={rules.consentNotice}
								actions={driverActions}
								isOtherDecisionPending={review.isSubmitting}
							/>
						}
					/>
					<DriverDocumentList
						driver={detail.driver}
						documents={rules.documents}
						offeredReview={rules.review}
						isApproveAvailable={rules.actions.some(
							(offer) =>
								offer.action === "approve" && offer.blockedBy.length === 0,
						)}
						changesRequested={rules.changesRequested}
						review={review}
						isOtherDecisionPending={driverActions.pending !== null}
					/>
					{/* Keyed so a new Review reloads the history from the newest page. */}
					<DriverReviewHistory
						key={detail.driver.latestReviewId ?? "none"}
						driverId={driverId}
						documentNames={
							new Map(
								rules.documents.map((entry) => [
									entry.document.key,
									entry.displayName,
								]),
							)
						}
					/>
				</div>
			) : null}
			<LeaveUnsavedGuard
				shouldBlock={() => rules?.review.isUnsent ?? false}
				title={t("admin.drivers.detail.leaveTitle")}
				description={t("admin.drivers.detail.leaveDescription")}
				confirmLabel={t("admin.drivers.detail.leaveConfirm")}
			/>
		</PageLayout>
	);
}
