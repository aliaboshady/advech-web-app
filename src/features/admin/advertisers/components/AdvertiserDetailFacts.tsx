import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { FormPanel } from "@/features/campaigns/components/Forms/FormPanel";
import { formatDate } from "@/lib/utils";
import { Fact, FactGrid } from "../../components/Fact";
import { AdvertiserDetail } from "../advertiser-detail";

type AdvertiserDetailFactsProps = {
	readonly advertiser: AdvertiserDetail;
	/** The Review actions, shown in the status panel. */
	readonly actions?: React.ReactNode;
};

function displayText(value: string | null): string {
	if (value === null || value.trim().length === 0) {
		return "—";
	}
	return value;
}

function contactName(advertiser: AdvertiserDetail): string | null {
	const parts = [
		advertiser.contact.firstName,
		advertiser.contact.lastName,
	].filter((part): part is string => part !== null && part.trim().length > 0);
	if (parts.length === 0) {
		return null;
	}
	return parts.join(" ");
}

function formatAcceptedAt(acceptedAt: string | null): string {
	if (acceptedAt === null) {
		return "—";
	}
	const formatted = formatDate(acceptedAt, "dateTime");
	if (formatted.length === 0 || formatted === "Invalid DateTime") {
		return "—";
	}
	return formatted;
}

/** Status with the last Review reason, then company, contact and Consent panels. */
export function AdvertiserDetailFacts({
	advertiser,
	actions,
}: AdvertiserDetailFactsProps) {
	const { t } = useTranslation();
	const companyFields = [
		{
			label: t("admin.advertisers.detail.companyName"),
			value: displayText(advertiser.company.name),
		},
		{
			label: t("admin.advertisers.detail.email"),
			value: displayText(advertiser.company.email),
		},
		{
			label: t("admin.advertisers.columns.country"),
			value: displayText(advertiser.company.country),
		},
		{
			label: t("admin.advertisers.columns.city"),
			value: displayText(advertiser.company.city),
		},
		{
			label: t("admin.advertisers.detail.telephone"),
			value: displayText(advertiser.company.telephone),
		},
		{
			label: t("admin.advertisers.detail.address"),
			value: displayText(advertiser.company.address),
		},
	] as const;
	const contactFields = [
		{
			label: t("admin.advertisers.detail.contactName"),
			value: displayText(contactName(advertiser)),
		},
		{
			label: t("admin.advertisers.detail.mobile"),
			value: displayText(advertiser.contact.mobile),
		},
		{
			label: t("admin.advertisers.detail.contactTitle"),
			value: displayText(advertiser.contact.title),
		},
	] as const;
	return (
		<>
			<FormPanel title={t("admin.advertisers.columns.status")}>
				<div>
					<StatusBadge kind="advertiser" status={advertiser.status} />
				</div>
				<FactGrid>
					<Fact
						label={t("admin.advertisers.detail.reviewReason")}
						value={
							advertiser.reviewReason === null ||
							advertiser.reviewReason.trim().length === 0
								? t("admin.advertisers.detail.noReviewReason")
								: advertiser.reviewReason
						}
						className="col-span-full whitespace-pre-wrap"
					/>
				</FactGrid>
				{actions}
			</FormPanel>
			<FormPanel
				title={t("admin.advertisers.detail.company")}
				description={t("admin.advertisers.detail.companyDescription")}
			>
				<FactGrid>
					<Facts fields={companyFields} />
				</FactGrid>
			</FormPanel>
			<FormPanel
				title={t("admin.advertisers.detail.contact")}
				description={t("admin.advertisers.detail.contactDescription")}
			>
				<FactGrid>
					<Facts fields={contactFields} />
				</FactGrid>
			</FormPanel>
			<FormPanel
				title={t("admin.advertisers.detail.consent")}
				description={
					advertiser.consent.complete
						? t("admin.advertisers.detail.consentAccepted")
						: t("admin.advertisers.detail.consentMissing")
				}
			>
				<FactGrid>
					<Fact
						label={t("admin.advertisers.detail.currentTermsVersion")}
						value={advertiser.consent.currentVersion}
					/>
					<Fact
						label={t("admin.advertisers.detail.acceptedVersion")}
						value={displayText(advertiser.consent.acceptedVersion)}
					/>
					<Fact
						label={t("admin.advertisers.detail.acceptedAt")}
						value={formatAcceptedAt(advertiser.consent.acceptedAt)}
					/>
				</FactGrid>
			</FormPanel>
		</>
	);
}

function Facts({
	fields,
}: {
	readonly fields: readonly {
		readonly label: string;
		readonly value: string;
	}[];
}) {
	return fields.map((field) => (
		<Fact key={field.label} label={field.label} value={field.value} />
	));
}
