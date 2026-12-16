import { CampaignEditableRegion } from "../components/CampaignEditableRegion";
import { CreativeForm } from "../components/Forms/CreativeForm";
import { Campaign } from "../types";

type Props = {
	id: string;
	campaign: Campaign;
};

export function CampaignCreativePage({ id, campaign }: Props) {
	return (
		<CampaignEditableRegion status={campaign.status}>
			<CreativeForm
				campaignId={id}
				status={campaign.status}
				creative={campaign.creatives[0] ?? null}
			/>
		</CampaignEditableRegion>
	);
}
