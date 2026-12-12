import { useTranslation } from "react-i18next";
import { PageLayout } from "@/components/PageLayout";
import { LookupItem } from "@/features/lookups/types";
import { Objective } from "@/features/Objectives/types";
import { lastListSearch } from "@/lib/last-list-search";
import { getCampaignSteps } from "../campaign-steps";
import { CampaignStepper } from "../components/CampaignStepper";
import { IdentityForm } from "../components/Forms/IdentityForm";

type Props = {
	objectives: Objective[];
	currencies: LookupItem[];
};

export function NewCampaignPage({ objectives, currencies }: Props) {
	const { t } = useTranslation();

	return (
		<PageLayout
			breadcrumbs={[
				{
					label: t("sidebar.campaigns"),
					link: "/campaigns",
					search: lastListSearch("/campaigns"),
				},
				{ label: t("campaigns.new.breadcrumb") },
			]}
			title={t("campaigns.new.title")}
			description={t("campaigns.new.description")}
			className="gap-section"
		>
			<CampaignStepper steps={getCampaignSteps({ current: "identity" })} />
			<IdentityForm
				submitButtonTitle={t("campaigns.identity.createAndContinue")}
				objectives={objectives}
				currencies={currencies}
			/>
		</PageLayout>
	);
}
