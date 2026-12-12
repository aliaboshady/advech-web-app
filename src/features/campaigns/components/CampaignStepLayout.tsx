import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { PageLayout } from "@/components/PageLayout";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { lastListSearch } from "@/lib/last-list-search";
import { type CampaignStep, getCampaignSteps } from "../campaign-steps";
import type { Campaign } from "../types";
import { CampaignStepper } from "./CampaignStepper";

type Props = {
	campaign: Campaign;
	step: CampaignStep;
	/** Gaps to show in the stepper when they are newer than Completeness. */
	missing?: readonly string[];
	description: string;
	children: ReactNode;
};

/**
 * Frame of one step of a saved Campaign: breadcrumbs, Campaign name as the title, its
 * status badge, the stepper (driven by Completeness) and the step body.
 */
export function CampaignStepLayout({
	campaign,
	step,
	missing = campaign.completeness.missing,
	description,
	children,
}: Props) {
	const { t } = useTranslation();
	return (
		<PageLayout
			breadcrumbs={[
				{
					label: t("sidebar.campaigns"),
					link: "/campaigns",
					search: lastListSearch("/campaigns"),
				},
				{ label: t(`campaigns.tabs.${step}`) },
			]}
			title={campaign.name}
			description={description}
			actions={<StatusBadge kind="campaign" status={campaign.status} />}
			className="gap-section"
		>
			<CampaignStepper
				campaignId={campaign.id}
				steps={getCampaignSteps({ current: step, missing })}
			/>
			{children}
		</PageLayout>
	);
}
