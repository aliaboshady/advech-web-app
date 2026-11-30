import { Link, useRouteContext } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { isPermissionDenied } from "@/features/access/is-permission-denied";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { DriverActionButtons } from "../components/DriverActionButtons";
import { DriverDetailFacts } from "../components/DriverDetailFacts";
import { DriverDocumentList } from "../components/DriverDocumentList";
import { DriverDetail } from "../driver-detail";
import { driverReviewRules } from "../driver-review-rules";
import { useDocumentReview } from "../use-document-review";
import { useDriverActions } from "../use-driver-actions";
import { DriverDetailError, useDriverDetail } from "../use-driver-detail";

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
	const review = useDocumentReview({
		driverId,
		onUpdated: detail.setDriver,
		onStale: reloadAfterStale,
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
		? driverReviewRules(detail.driver, me?.access ?? null)
		: null;
	return (
		<PageLayout
			breadcrumbs={[
				{ label: t("admin.drivers.title"), link: "/admin/drivers" },
				{ label: title },
			]}
			description={
				detail.driver ? t("admin.drivers.detail.description") : undefined
			}
			className="gap-section"
		>
			{detail.driver === null && detail.isLoading ? (
				<DriverDetailSkeleton label={t("admin.drivers.detail.loading")} />
			) : null}
			{detail.driver === null && loadError ? (
				<LoadErrorState
					description={loadError}
					action={
						<Button asChild variant="secondary">
							<Link to="/admin/drivers">
								<ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
								{t("admin.drivers.detail.backToQueue")}
							</Link>
						</Button>
					}
				/>
			) : null}
			{detail.driver && rules ? (
				<>
					<DriverDetailFacts
						driver={detail.driver}
						consentNotice={rules.consentNotice}
						actions={
							<DriverActionButtons
								offers={rules.actions}
								optionalDocumentPending={rules.optionalDocumentPending}
								consentNotice={rules.consentNotice}
								actions={driverActions}
								isOtherDecisionPending={review.pending !== null}
							/>
						}
					/>
					<DriverDocumentList
						documents={rules.documents}
						changesRequested={rules.changesRequested}
						review={review}
						isOtherDecisionPending={driverActions.pending !== null}
					/>
				</>
			) : null}
		</PageLayout>
	);
}

/** Card-shaped placeholders that keep the layout of the loaded detail. */
function DriverDetailSkeleton({ label }: { readonly label: string }) {
	return (
		<div role="status" aria-busy="true" className="flex flex-col gap-section">
			<span className="sr-only">{label}</span>
			{[0, 1, 2, 3, 4].map((card) => (
				<div
					key={card}
					aria-hidden="true"
					className="flex flex-col gap-stack rounded-lg border border-border bg-card p-4"
				>
					<Skeleton className="h-5 w-40" />
					<div className="grid grid-cols-1 gap-stack @md/pageLayout:grid-cols-2">
						<Skeleton className="h-10 w-full" />
						<Skeleton className="h-10 w-full" />
					</div>
				</div>
			))}
		</div>
	);
}
