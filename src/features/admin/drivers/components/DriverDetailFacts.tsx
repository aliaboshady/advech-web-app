import { useTranslation } from "react-i18next";
import { FormSectionCard } from "@/components/FormSectionCard";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { DriverDetail } from "../driver-detail";
import { DriverNotice } from "../driver-review-rules";
import { DriverFact, displayText, displayTime } from "./DriverFact";
import { DriverNotices } from "./DriverNotices";

type DriverDetailFactsProps = {
	readonly driver: DriverDetail;
	readonly notices: readonly DriverNotice[];
};

/** Status, personal details, vehicle and Consent, each in its own card. */
export function DriverDetailFacts({ driver, notices }: DriverDetailFactsProps) {
	const { t } = useTranslation();
	const { personal, vehicle, consent } = driver;
	const personalFields = [
		{ label: t("admin.drivers.detail.firstName"), value: personal.firstName },
		{ label: t("admin.drivers.detail.lastName"), value: personal.lastName },
		{ label: t("admin.drivers.detail.phone"), value: personal.phone },
		{ label: t("admin.drivers.detail.email"), value: personal.email },
		{
			label: t("admin.drivers.detail.governorate"),
			value: personal.governorate,
		},
		{ label: t("admin.drivers.detail.city"), value: personal.city },
	];
	const vehicleFields = [
		{ label: t("admin.drivers.detail.make"), value: vehicle.make },
		{ label: t("admin.drivers.detail.model"), value: vehicle.model },
		{ label: t("admin.drivers.detail.year"), value: vehicle.year },
		{ label: t("admin.drivers.detail.bodyType"), value: vehicle.bodyType },
		{
			label: t("admin.drivers.detail.plateNumber"),
			value: vehicle.plateNumber,
		},
		{ label: t("admin.drivers.detail.usageType"), value: vehicle.usageType },
	];
	const consentNotice = notices.find(
		(notice) => notice === "consentMissing" || notice === "consentOutdated",
	);
	return (
		<>
			<FormSectionCard title={t("admin.drivers.detail.status")}>
				<div className="flex flex-col items-start gap-1 @md/formSection:col-span-2">
					<StatusBadge kind="driver" status={driver.status} />
				</div>
				<DriverFact
					label={t("admin.drivers.detail.createdAt")}
					value={displayTime(driver.createdAt)}
				/>
				<DriverFact
					label={t("admin.drivers.detail.updatedAt")}
					value={displayTime(driver.updatedAt)}
				/>
				{notices.length > 0 ? (
					<div className="@md/formSection:col-span-2">
						<DriverNotices notices={notices} />
					</div>
				) : null}
			</FormSectionCard>
			<FormSectionCard
				title={t("admin.drivers.detail.personal")}
				description={t("admin.drivers.detail.personalDescription")}
			>
				{personalFields.map((field) => (
					<DriverFact
						key={field.label}
						label={field.label}
						value={displayText(field.value)}
					/>
				))}
				<DriverFact
					label={t("admin.drivers.detail.dateOfBirth")}
					value={displayTime(personal.dateOfBirth, "date")}
				/>
			</FormSectionCard>
			<FormSectionCard
				title={t("admin.drivers.detail.vehicle")}
				description={t("admin.drivers.detail.vehicleDescription")}
			>
				{vehicleFields.map((field) => (
					<DriverFact
						key={field.label}
						label={field.label}
						value={displayText(field.value)}
					/>
				))}
			</FormSectionCard>
			<FormSectionCard
				title={t("admin.drivers.detail.consent")}
				description={
					consentNotice === undefined
						? t("admin.drivers.detail.consentCurrent")
						: t(`admin.drivers.detail.${consentNotice}`)
				}
			>
				<DriverFact
					label={t("admin.drivers.detail.currentTermsVersion")}
					value={displayText(consent.currentVersion)}
				/>
				<DriverFact
					label={t("admin.drivers.detail.acceptedVersion")}
					value={displayText(consent.acceptedVersion)}
				/>
				<DriverFact
					label={t("admin.drivers.detail.acceptedAt")}
					value={displayTime(consent.acceptedAt)}
				/>
			</FormSectionCard>
		</>
	);
}
