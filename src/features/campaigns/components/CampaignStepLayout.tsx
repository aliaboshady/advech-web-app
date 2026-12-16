import {
	createContext,
	type ReactNode,
	useContext,
	useLayoutEffect,
	useState,
} from "react";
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
	/** The step body (the step route's outlet). */
	children?: ReactNode;
};

const ReportGaps = createContext<
	(missing: readonly string[] | undefined) => void
>(() => {});

/**
 * Frame of every step of a saved Campaign: breadcrumbs, Campaign name as the
 * title, its status badge, the stepper (driven by Completeness) and the step
 * body. `CampaignStepFrame` renders it around the `$id` outlet so it stays
 * mounted between steps and the stepper's highlight glides to the new step.
 */
export function CampaignStepLayout({ campaign, step, children }: Props) {
	const { t } = useTranslation();
	const [reported, setReported] = useState<readonly string[] | undefined>();
	const missing = reported ?? campaign.completeness.missing;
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
			description={t(`campaigns.${step}.description`)}
			actions={<StatusBadge kind="campaign" status={campaign.status} />}
			className="gap-section"
		>
			<CampaignStepper
				campaignId={campaign.id}
				steps={getCampaignSteps({ current: step, missing })}
			/>
			<ReportGaps.Provider value={setReported}>{children}</ReportGaps.Provider>
		</PageLayout>
	);
}

/**
 * Shows `missing` in the stepper instead of Completeness while the calling
 * step is on screen, for gaps newer than Completeness.
 */
export function useCampaignStepGaps(missing: readonly string[]) {
	const report = useContext(ReportGaps);
	useLayoutEffect(() => {
		report(missing);
		return () => report(undefined);
	}, [report, missing]);
}
