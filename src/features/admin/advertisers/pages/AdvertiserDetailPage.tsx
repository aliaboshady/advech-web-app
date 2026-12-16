import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { skeletonHandoff } from "@/components/ui/skeleton";
import { isPermissionDenied } from "@/features/access/is-permission-denied";
import { resolveErrorMessage } from "@/lib/error-messages";
import { lastListSearch } from "@/lib/last-list-search";
import { cn, isErrorResponse } from "@/lib/utils";
import { DetailSkeleton } from "../../components/DetailSkeleton";
import { AdvertiserDetailFacts } from "../components/AdvertiserDetailFacts";
import { AdvertiserReviewActions } from "../components/AdvertiserReviewActions";
import {
	AdvertiserDetailError,
	useAdvertiserDetail,
} from "../use-advertiser-detail";

type AdvertiserDetailPageProps = {
	readonly advertiserId: string;
};

function describeLoadError(
	error: AdvertiserDetailError,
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
	if (error.code === "ADVERTISER_NOT_FOUND") {
		return notFound;
	}
	return resolveErrorMessage(error, language);
}

/** One Advertiser, judged and acted on from the review queue. */
export function AdvertiserDetailPage({
	advertiserId,
}: AdvertiserDetailPageProps) {
	const { t, i18n } = useTranslation();
	const detail = useAdvertiserDetail(advertiserId);
	const loadError = describeLoadError(
		detail.error,
		i18n.language,
		t("admin.advertisers.detail.loadError"),
		t("admin.advertisers.detail.notFound"),
	);
	const companyName = detail.advertiser?.company.name?.trim();
	const title =
		companyName && companyName.length > 0
			? companyName
			: t("admin.advertisers.detail.title");
	return (
		<PageLayout
			breadcrumbs={[
				{
					label: t("admin.advertisers.title"),
					link: "/admin/advertisers",
					search: lastListSearch("/admin/advertisers"),
				},
				{ label: title },
			]}
			title={title}
			description={
				detail.advertiser || detail.isLoading
					? t("admin.advertisers.detail.description")
					: undefined
			}
			className="gap-section"
		>
			{detail.advertiser === null && detail.isLoading ? (
				<DetailSkeleton
					label={t("admin.advertisers.detail.loading")}
					panels={4}
				/>
			) : null}
			{detail.advertiser === null && loadError ? (
				<LoadErrorState
					description={loadError}
					action={
						<Button asChild variant="secondary">
							<Link
								to="/admin/advertisers"
								search={lastListSearch("/admin/advertisers")}
							>
								<ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
								{t("admin.advertisers.detail.backToQueue")}
							</Link>
						</Button>
					}
				/>
			) : null}
			{detail.advertiser ? (
				<div className={cn("flex flex-col gap-section", skeletonHandoff)}>
					<AdvertiserDetailFacts
						advertiser={detail.advertiser}
						actions={
							<AdvertiserReviewActions
								advertiser={detail.advertiser}
								onUpdated={detail.setAdvertiser}
								onInvalidTransition={async () => {
									await detail.reload().catch(() => undefined);
								}}
							/>
						}
					/>
				</div>
			) : null}
		</PageLayout>
	);
}
