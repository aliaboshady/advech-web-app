import { Link } from "@tanstack/react-router";
import { ListChecks } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { CampaignReviewSummary } from "../components/CampaignReviewSummary";
import { CampaignStepActionBar } from "../components/CampaignStepActionBar";
import { CampaignStepLayout } from "../components/CampaignStepLayout";
import { FormPanel } from "../components/Forms/FormPanel";
import { SubmitCampaignAction } from "../components/SubmitCampaignAction";
import { WithdrawCampaignAction } from "../components/WithdrawCampaignAction";
import { offersMove } from "../lifecycle-moves";
import {
	buildCampaignReviewGaps,
	type CampaignWizardStep,
	type MissingRequirementItem,
} from "../review-gaps";
import type { Campaign } from "../types";

type Props = {
	id: string;
	campaign: Campaign;
};

/** Gaps a refused Submission reported, for the Campaign as it was then loaded. */
type RefusedSubmission = {
	campaign: Campaign;
	missing: readonly string[];
};

export function CampaignReviewPage({ id, campaign }: Props) {
	const { t } = useTranslation();
	const [refusedGaps, setRefusedGaps] = useState<RefusedSubmission | null>(
		null,
	);
	// A refused Submission's gaps stand in for Completeness until the route
	// loads the Campaign again (a new object).
	const missing =
		refusedGaps?.campaign === campaign
			? refusedGaps.missing
			: campaign.completeness.missing;
	const gaps = buildCampaignReviewGaps({
		campaignId: id,
		status: campaign.status,
		missing,
	});
	const isNotEditable =
		gaps.submit.isDisabled && gaps.submit.reason === "notEditable";
	return (
		<CampaignStepLayout
			campaign={campaign}
			step="review"
			missing={missing}
			description={t("campaigns.review.description")}
		>
			<CampaignReviewSummary campaign={campaign} />
			{gaps.missing.length > 0 ? (
				<FormPanel
					title={t("campaigns.review.missingTitle")}
					icon={<ListChecks className="size-5" />}
				>
					<ul className="flex flex-col gap-2">
						{gaps.missing.map((item) => (
							<li key={item.code} className="text-body-md">
								<MissingItem item={item} campaignId={id} />
							</li>
						))}
					</ul>
				</FormPanel>
			) : null}
			<CampaignStepActionBar>
				{isNotEditable ? (
					<p className="text-body-md text-muted-foreground">
						{t("campaigns.review.submitDisabled.notEditable")}
					</p>
				) : null}
				{offersMove(campaign.status, "submit") ? (
					<SubmitCampaignAction
						campaignId={id}
						state={gaps.submit}
						onRefusedWithGaps={(refusedMissing) =>
							setRefusedGaps({ campaign, missing: refusedMissing })
						}
					/>
				) : null}
				{isNotEditable && offersMove(campaign.status, "withdraw") ? (
					<WithdrawCampaignAction campaign={campaign} />
				) : null}
			</CampaignStepActionBar>
		</CampaignStepLayout>
	);
}

function MissingItem({
	item,
	campaignId,
}: {
	item: MissingRequirementItem;
	campaignId: string;
}) {
	const { t } = useTranslation();
	const label = item.labelKey
		? t(item.labelKey)
		: t("campaigns.review.missingUnknown", { code: item.code });
	if (!item.step) {
		return <span>{label}</span>;
	}
	return (
		<StepLink campaignId={campaignId} step={item.step}>
			{label}
		</StepLink>
	);
}

function StepLink({
	campaignId,
	step,
	children,
}: {
	campaignId: string;
	step: CampaignWizardStep;
	children: ReactNode;
}) {
	const className =
		"text-foreground underline underline-offset-4 hover:text-muted-foreground";
	if (step === "identity") {
		return (
			<Link
				to="/campaigns/$id/identity"
				params={{ id: campaignId }}
				className={className}
			>
				{children}
			</Link>
		);
	}
	if (step === "targeting") {
		return (
			<Link
				to="/campaigns/$id/targeting"
				params={{ id: campaignId }}
				className={className}
			>
				{children}
			</Link>
		);
	}
	return (
		<Link
			to="/campaigns/$id/creative"
			params={{ id: campaignId }}
			className={className}
		>
			{children}
		</Link>
	);
}
