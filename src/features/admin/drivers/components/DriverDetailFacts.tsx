import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { FormPanel } from "@/features/campaigns/components/Forms/FormPanel";
import { Fact, FactGrid } from "../../components/Fact";
import { DriverDetail } from "../driver-detail";
import { displayText, displayTime } from "../driver-display";
import { ConsentNotice } from "../driver-review-rules";
import { DriverWarning } from "./DriverWarning";

type DriverDetailFactsProps = {
	readonly driver: DriverDetail;
	readonly consentNotice: ConsentNotice;
	/** The Driver actions, shown in the status panel. */
	readonly actions?: React.ReactNode;
};

const USAGE_TYPE_KEYS = {
	PERSONAL: "admin.drivers.detail.usageTypes.PERSONAL",
	RIDE_HAILING: "admin.drivers.detail.usageTypes.RIDE_HAILING",
} as const;

/** A known usage type in the Admin's language, else the backend's value. */
function usageTypeKey(
	usageType: string | null,
): (typeof USAGE_TYPE_KEYS)[keyof typeof USAGE_TYPE_KEYS] | null {
	if (usageType === null || !Object.hasOwn(USAGE_TYPE_KEYS, usageType)) {
		return null;
	}
	return USAGE_TYPE_KEYS[usageType as keyof typeof USAGE_TYPE_KEYS];
}

/** Status, personal details, vehicle and Consent, each in its own panel. */
export function DriverDetailFacts({
	driver,
	consentNotice,
	actions,
}: DriverDetailFactsProps) {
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
	const knownUsageType = usageTypeKey(vehicle.usageType);
	const vehicleFields = [
		{ label: t("admin.drivers.detail.make"), value: vehicle.make },
		{ label: t("admin.drivers.detail.model"), value: vehicle.model },
		{ label: t("admin.drivers.detail.year"), value: vehicle.year },
		{ label: t("admin.drivers.detail.bodyType"), value: vehicle.bodyType },
		{
			label: t("admin.drivers.detail.plateNumber"),
			value: vehicle.plateNumber,
		},
		{
			label: t("admin.drivers.detail.usageType"),
			value: knownUsageType ? t(knownUsageType) : vehicle.usageType,
		},
	];
	return (
		<>
			<FormPanel title={t("admin.drivers.detail.status")}>
				<div>
					<StatusBadge kind="driver" status={driver.status} />
				</div>
				<FactGrid>
					<Fact
						label={t("admin.drivers.detail.createdAt")}
						value={displayTime(driver.createdAt)}
					/>
					<Fact
						label={t("admin.drivers.detail.updatedAt")}
						value={displayTime(driver.updatedAt)}
					/>
				</FactGrid>
				{actions}
			</FormPanel>
			<FormPanel
				title={t("admin.drivers.detail.personal")}
				description={t("admin.drivers.detail.personalDescription")}
			>
				<FactGrid>
					{personalFields.map((field) => (
						<Fact
							key={field.label}
							label={field.label}
							value={displayText(field.value)}
						/>
					))}
					<Fact
						label={t("admin.drivers.detail.dateOfBirth")}
						value={displayTime(personal.dateOfBirth, "date")}
					/>
				</FactGrid>
			</FormPanel>
			<FormPanel
				title={t("admin.drivers.detail.vehicle")}
				description={t("admin.drivers.detail.vehicleDescription")}
			>
				<FactGrid>
					{vehicleFields.map((field) => (
						<Fact
							key={field.label}
							label={field.label}
							value={displayText(field.value)}
						/>
					))}
				</FactGrid>
			</FormPanel>
			<FormPanel
				title={t("admin.drivers.detail.consent")}
				description={
					consentNotice === null
						? t("admin.drivers.detail.consentCurrent")
						: undefined
				}
			>
				{consentNotice !== null ? (
					<DriverWarning>
						{t(`admin.drivers.detail.${consentNotice}`)}
					</DriverWarning>
				) : null}
				<FactGrid>
					<Fact
						label={t("admin.drivers.detail.currentTermsVersion")}
						value={displayText(consent.currentVersion)}
					/>
					<Fact
						label={t("admin.drivers.detail.acceptedVersion")}
						value={displayText(consent.acceptedVersion)}
					/>
					<Fact
						label={t("admin.drivers.detail.acceptedAt")}
						value={displayTime(consent.acceptedAt)}
					/>
				</FactGrid>
			</FormPanel>
		</>
	);
}
