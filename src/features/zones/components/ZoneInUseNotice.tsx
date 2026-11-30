import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { BlockingCampaign } from "../zone-delete";

type Props = {
	/** The Campaigns that still target the Zone, named where they could be read. */
	campaigns: readonly BlockingCampaign[];
	/** The Campaign open on this screen, if any; it is not linked to itself. */
	currentCampaignId?: string;
};

/**
 * Why a Zone can't be deleted yet: the Campaigns holding it, each linked to
 * its Targeting step, and how to release it.
 */
export function ZoneInUseNotice({ campaigns, currentCampaignId }: Props) {
	const { t } = useTranslation();
	return (
		<div className="flex flex-col gap-3 text-body-sm">
			<p className="text-muted-foreground">
				{t("zones.delete.inUse.description")}
			</p>
			<ul className="flex list-disc flex-col gap-1.5 ps-5">
				{campaigns.map((campaign) => {
					const name = campaign.name ?? t("zones.delete.inUse.unnamedCampaign");
					if (campaign.id === currentCampaignId) {
						return (
							<li key={campaign.id}>
								<span className="font-medium">{name}</span>
								{" · "}
								<span className="text-muted-foreground">
									{t("zones.delete.inUse.thisCampaign")}
								</span>
							</li>
						);
					}
					return (
						<li key={campaign.id}>
							<Link
								to="/campaigns/$id/targeting"
								params={{ id: campaign.id }}
								className="font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground"
							>
								{name}
							</Link>
						</li>
					);
				})}
			</ul>
		</div>
	);
}
