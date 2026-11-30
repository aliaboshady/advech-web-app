import { Link } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { FormSectionCard } from "@/components/FormSectionCard";
import { CampaignReviewSummary } from "../components/CampaignReviewSummary";
import { CampaignStepLayout } from "../components/CampaignStepLayout";
import { SubmitCampaignAction } from "../components/SubmitCampaignAction";
import { WithdrawCampaignAction } from "../components/WithdrawCampaignAction";
import { offeredLifecycleMoves } from "../lifecycle-moves";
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
	const [refused, setRefused] = useState<RefusedSubmission | null>(null);
	// A refused Submission's gaps stand in for Completeness until the route
	// loads the Campaign again (a new object).
	const missing =
		refused?.campaign === campaign
			? refused.missing
			: campaign.completeness.missing;
	const gaps = buildCampaignReviewGaps({
		campaignId: id,
		status: campaign.status,
		missing,
	});
	const offers = (move: "submit" | "withdraw") =>
		offeredLifecycleMoves(campaign.status).some(
			(offered) => offered.move === move,
		);
	return (
		<CampaignStepLayout
			campaign={campaign}
			activeTabId={4}
			description={t("campaigns.review.description")}
		>
			<CampaignReviewSummary campaign={campaign} />
			{gaps.missing.length > 0 ? (
				<FormSectionCard title={t("campaigns.review.missingTitle")}>
					<ul className="flex flex-col gap-2 @md/formSection:col-span-2">
						{gaps.missing.map((item) => (
							<li key={item.code} className="text-body-md">
								<MissingItem item={item} campaignId={id} />
							</li>
						))}
					</ul>
				</FormSectionCard>
			) : null}
			{offers("submit") ? (
				<SubmitCampaignAction
					campaignId={id}
					state={gaps.submit}
					onRefusedWithGaps={(refusedMissing) =>
						setRefused({ campaign, missing: refusedMissing })
					}
				/>
			) : null}
			{gaps.submit.isDisabled && gaps.submit.reason === "notEditable" ? (
				<div className="flex flex-col items-end gap-2">
					{offers("withdraw") ? (
						<WithdrawCampaignAction campaign={campaign} />
					) : null}
					{/* No Submit button here, so say why it is absent. */}
					<p className="text-body-md text-muted-foreground">
						{t("campaigns.review.submitDisabled.notEditable")}
					</p>
				</div>
			) : null}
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
