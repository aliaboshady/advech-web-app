import { useRouter } from "@tanstack/react-router";
import { FormikProps, useFormik } from "formik";
import { Car, Clock, Minus, Plus, Store, Users } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Dropdown from "@/components/inputs/Dropdown";
import { ToggleChip } from "@/components/inputs/ToggleChip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { LookupItem, SchedulePresetOption } from "@/features/lookups/types";
import { Zone } from "@/features/zones/types";
import useRequest from "@/hooks/useRequest";
import { handleFormikError } from "@/lib/utils";
import { BackendResponse } from "@/types";
import { updateCampaignTargeting } from "../../api/update-campaign-targeting";
import {
	buildCampaignTargetingPayload,
	initialTimeZoneId,
	TargetingFormValues,
} from "../../build-campaign-targeting-payload";
import { isCampaignEditable } from "../../is-campaign-editable";
import { TARGETING_ERROR_FIELDS } from "../../targeting-error-fields";
import { targetingValidationSchema } from "../../targeting-validation";
import {
	mergeZoneOptions,
	renameZoneOption,
	withoutZone,
	withoutZoneId,
	ZoneOption,
} from "../../targeting-zones";
import {
	Campaign,
	CampaignDayparting,
	CampaignZone,
	DeliveryMode,
	LookupRef,
	UpdateCampaignTargetingPayload,
	ZoneRole,
} from "../../types";
import { CampaignStepActionBar } from "../CampaignStepActionBar";
import { ChoiceButton } from "./ChoiceButton";
import { DaypartingFields } from "./DaypartingFields";
import { FieldMessage } from "./FieldMessage";
import { FormField } from "./FormField";
import { FormPanel } from "./FormPanel";
import { ZoneFields } from "./ZoneFields";

const TARGETING_FIELD_NAMES: Record<string, string> = {
	"dayparting.days": "days",
	"dayparting.startTime": "startTime",
	"dayparting.endTime": "endTime",
};

const AGE_MIN = 13;
const AGE_MAX = 99;
const CARS_MIN = 1;

function wholeNumberOr(value: string, fallback: number): number {
	return /^\d+$/.test(value.trim()) ? Number(value.trim()) : fallback;
}

/** Slider thumbs for the age fields; a blank side sits at its end of the range. */
function ageSliderValue(minAge: string, maxAge: string): [number, number] {
	const clamp = (age: number) => Math.min(AGE_MAX, Math.max(AGE_MIN, age));
	return [
		clamp(wholeNumberOr(minAge, AGE_MIN)),
		clamp(wholeNumberOr(maxAge, AGE_MAX)),
	];
}

type Props = {
	campaign: Campaign;
	timeZones: LookupItem[];
	schedulePresets: SchedulePresetOption[];
	interests: LookupItem[];
	venueTypes: LookupItem[];
	zones: Zone[];
};

function formatOptionalNumber(value: number | null): string {
	if (value === null) {
		return "";
	}
	return String(value);
}

function initialDaypartingKind(
	dayparting: CampaignDayparting | null,
): TargetingFormValues["daypartingKind"] {
	if (!dayparting) {
		return "";
	}
	if (dayparting.schedulePresetCode) {
		return "preset";
	}
	return "custom";
}

function zoneIdsByRole(zones: CampaignZone[], role: ZoneRole): string[] {
	return zones.filter((zone) => zone.role === role).map((zone) => zone.id);
}

function toTargetingFormValues(
	campaign: Campaign,
	timeZones: LookupItem[],
): TargetingFormValues {
	const dayparting = campaign.targeting.dayparting;
	return {
		timeZoneId: initialTimeZoneId(
			campaign.targeting.timeZone?.id,
			timeZones.map((zone) => zone.id),
			Intl.DateTimeFormat().resolvedOptions().timeZone,
		),
		daypartingEdited: false,
		daypartingKind: initialDaypartingKind(dayparting),
		schedulePresetCode: dayparting?.schedulePresetCode ?? "",
		days: dayparting?.days ?? [],
		startTime: dayparting?.startTime ?? "",
		endTime: dayparting?.endTime ?? "",
		daypartName: dayparting?.name ?? "",
		minAge: formatOptionalNumber(campaign.targeting.age.minAge),
		maxAge: formatOptionalNumber(campaign.targeting.age.maxAge),
		interestsEdited: false,
		interestCodes: campaign.targeting.interests.map((interest) => interest.id),
		venueTypesEdited: false,
		venueTypeCodes: campaign.targeting.venueTypes.map(
			(venueType) => venueType.id,
		),
		inclusionZonesEdited: false,
		inclusionZoneIds: zoneIdsByRole(campaign.targeting.zones, "INCLUSION"),
		exclusionZonesEdited: false,
		exclusionZoneIds: zoneIdsByRole(campaign.targeting.zones, "EXCLUSION"),
		carsCount: formatOptionalNumber(campaign.targeting.buy.carsCount),
		deliveryMode: campaign.targeting.buy.deliveryMode ?? "",
	};
}

function withSavedTimeZone(
	timeZones: LookupItem[],
	saved: LookupRef | null,
): LookupItem[] {
	if (!saved || timeZones.some((zone) => zone.id === saved.id)) {
		return timeZones;
	}
	return [{ id: saved.id, name: saved.name }, ...timeZones];
}

function visibleFieldError(
	formik: FormikProps<TargetingFormValues>,
	name: keyof TargetingFormValues,
): string {
	const message = formik.errors[name];
	if (typeof message !== "string" || !message) {
		return "";
	}
	if (!formik.touched[name] && formik.submitCount === 0) {
		return "";
	}
	return message;
}

export function TargetingForm({
	campaign,
	timeZones,
	schedulePresets,
	interests,
	venueTypes,
	zones,
}: Props) {
	const { t } = useTranslation();
	const router = useRouter();
	const isReadOnly = !isCampaignEditable(campaign.status);
	const [zoneLibrary, setZoneLibrary] = useState<ZoneOption[]>(() =>
		mergeZoneOptions(zones, campaign.targeting.zones),
	);
	const {
		request: requestUpdate,
		isLoading: isSaving,
		isSuccess: isSaved,
	} = useRequest<UpdateCampaignTargetingPayload, BackendResponse<Campaign>>(
		updateCampaignTargeting,
	);
	const formik = useFormik<TargetingFormValues>({
		initialValues: toTargetingFormValues(campaign, timeZones),
		validationSchema: targetingValidationSchema,
		onSubmit: async (values) => {
			if (isReadOnly) {
				return;
			}
			try {
				await requestUpdate({
					id: campaign.id,
					...buildCampaignTargetingPayload(values),
				});
				await router.navigate({
					to: "/campaigns/$id/creative",
					params: { id: campaign.id },
				});
			} catch (error) {
				handleFormikError(
					error,
					formik,
					TARGETING_FIELD_NAMES,
					TARGETING_ERROR_FIELDS,
				);
			}
		},
	});
	const fieldError = (name: keyof TargetingFormValues): string =>
		visibleFieldError(formik, name);
	const zoneError = (formik.errors as Record<string, unknown>).zones;
	const zoneMessage = typeof zoneError === "string" ? zoneError : "";
	const timeZoneItems = withSavedTimeZone(
		timeZones,
		campaign.targeting.timeZone,
	);
	const ageRange = ageSliderValue(formik.values.minAge, formik.values.maxAge);
	const hasAge = Boolean(formik.values.minAge || formik.values.maxAge);
	const carsCount = wholeNumberOr(formik.values.carsCount, 0);
	const setCarsCount = (count: number): void => {
		formik.setFieldValue("carsCount", String(Math.max(CARS_MIN, count)));
		formik.setFieldTouched("carsCount", true, false);
	};
	return (
		<form
			onSubmit={formik.handleSubmit}
			className="flex w-full flex-col gap-section"
		>
			<div className="grid items-start gap-section lg:grid-cols-5">
				<div className="flex min-w-0 flex-col gap-section lg:col-span-3">
					<ZoneFields
						campaignId={campaign.id}
						zones={zoneLibrary}
						inclusionZoneIds={formik.values.inclusionZoneIds}
						exclusionZoneIds={formik.values.exclusionZoneIds}
						readOnly={isReadOnly}
						inclusionError={fieldError("inclusionZoneIds")}
						exclusionError={fieldError("exclusionZoneIds")}
						zonesError={formik.submitCount > 0 ? zoneMessage : ""}
						onInclusionChange={(zoneIds) => {
							formik.setFieldValue("inclusionZoneIds", zoneIds);
							formik.setFieldValue("inclusionZonesEdited", true);
						}}
						onExclusionChange={(zoneIds) => {
							formik.setFieldValue("exclusionZoneIds", zoneIds);
							formik.setFieldValue("exclusionZonesEdited", true);
						}}
						onZoneCreated={(zone) => {
							// Merging the Campaign's saved Zones again would bring back a
							// deleted Zone or an old name.
							setZoneLibrary((current) =>
								mergeZoneOptions([...current, zone], []),
							);
						}}
						onZoneRenamed={(zone) => {
							setZoneLibrary((current) => renameZoneOption(current, zone));
						}}
						onZoneDeleted={({ id }) => {
							setZoneLibrary((current) => withoutZone(current, id));
							// Only the selections change; every other unsaved edit stays.
							void formik.setValues((current) => ({
								...current,
								inclusionZoneIds: withoutZoneId(current.inclusionZoneIds, id),
								exclusionZoneIds: withoutZoneId(current.exclusionZoneIds, id),
							}));
						}}
					/>
					<FormPanel
						title={t("campaigns.targeting.venueTypes")}
						description={t(
							"campaigns.targeting.sections.venueTypesDescription",
						)}
						icon={<Store className="size-5" />}
					>
						<ChipGroup
							items={venueTypes}
							selected={formik.values.venueTypeCodes}
							readOnly={isReadOnly}
							error={fieldError("venueTypeCodes")}
							onChange={(codes) => {
								formik.setFieldValue("venueTypeCodes", codes);
								formik.setFieldValue("venueTypesEdited", true);
							}}
						/>
					</FormPanel>
				</div>
				<div className="flex min-w-0 flex-col gap-section lg:col-span-2">
					<FormPanel
						title={t("campaigns.targeting.dayparting")}
						description={t("campaigns.targeting.sections.timingDescription")}
						icon={<Clock className="size-5" />}
					>
						<FormField
							caps
							label={t("campaigns.targeting.timeZone")}
							hint={t("campaigns.targeting.timeZoneHint")}
							error={fieldError("timeZoneId")}
						>
							<Dropdown
								items={timeZoneItems.map((zone) => ({
									value: zone.id,
									label: zone.name,
								}))}
								selected={formik.values.timeZoneId}
								setSelected={(value: string) => {
									formik.setFieldValue("timeZoneId", value);
									formik.setFieldTouched("timeZoneId", true, false);
								}}
								disabled={isReadOnly}
								placeholder={t("campaigns.targeting.timeZone")}
								error={fieldError("timeZoneId")}
								hideErrorMessage
								className="w-full text-body-md!"
							/>
						</FormField>
						<DaypartingFields
							formik={formik}
							schedulePresets={schedulePresets}
							readOnly={isReadOnly}
							fieldError={fieldError}
						/>
					</FormPanel>
					<FormPanel
						title={t("campaigns.targeting.sections.audience")}
						description={t("campaigns.targeting.sections.audienceDescription")}
						icon={<Users className="size-5" />}
					>
						<FormField
							caps
							label={t("campaigns.targeting.ageRange")}
							error={fieldError("minAge") || fieldError("maxAge")}
							aside={
								<span className="flex items-center gap-3 text-body-md">
									<span
										className={
											hasAge ? "tabular-nums" : "text-muted-foreground"
										}
									>
										{hasAge
											? `${ageRange[0]} – ${ageRange[1]}`
											: t("campaigns.targeting.anyAge")}
									</span>
									{hasAge && !isReadOnly ? (
										<Button
											type="button"
											variant="ghost"
											size="xs"
											className="text-muted-foreground"
											onClick={() => {
												formik.setValues({
													...formik.values,
													minAge: "",
													maxAge: "",
												});
											}}
										>
											{t("campaigns.targeting.clear")}
										</Button>
									) : null}
								</span>
							}
						>
							<Slider
								min={AGE_MIN}
								max={AGE_MAX}
								step={1}
								minStepsBetweenThumbs={1}
								value={ageRange}
								disabled={isReadOnly}
								thumbLabels={[
									t("campaigns.targeting.minAge"),
									t("campaigns.targeting.maxAge"),
								]}
								className="py-2"
								onValueChange={([min, max]) => {
									// Write only the bound that moved: a blank side stays blank
									// (no limit) until its own thumb is dragged.
									formik.setValues({
										...formik.values,
										minAge:
											min === ageRange[0] ? formik.values.minAge : String(min),
										maxAge:
											max === ageRange[1] ? formik.values.maxAge : String(max),
									});
								}}
							/>
						</FormField>
						<FormField caps label={t("campaigns.targeting.interests")}>
							<ChipGroup
								items={interests}
								selected={formik.values.interestCodes}
								readOnly={isReadOnly}
								error={fieldError("interestCodes")}
								onChange={(codes) => {
									formik.setFieldValue("interestCodes", codes);
									formik.setFieldValue("interestsEdited", true);
								}}
							/>
						</FormField>
					</FormPanel>
					<FormPanel
						title={t("campaigns.targeting.sections.delivery")}
						description={t("campaigns.targeting.sections.deliveryDescription")}
						icon={<Car className="size-5" />}
					>
						<FormField
							caps
							htmlFor="carsCount"
							label={t("campaigns.targeting.carsCount")}
							error={fieldError("carsCount")}
						>
							<div className="flex items-center gap-2">
								<Button
									type="button"
									variant="outline"
									size="icon"
									disabled={isReadOnly || carsCount <= CARS_MIN}
									aria-label={t("campaigns.targeting.fewerCars")}
									onClick={() => setCarsCount(carsCount - 1)}
								>
									<Minus />
								</Button>
								<Input
									id="carsCount"
									name="carsCount"
									type="number"
									inputMode="numeric"
									min={CARS_MIN}
									placeholder="1"
									value={formik.values.carsCount}
									disabled={isReadOnly}
									onChange={formik.handleChange}
									onBlur={formik.handleBlur}
									aria-invalid={Boolean(fieldError("carsCount"))}
									className="text-center tabular-nums"
								/>
								<Button
									type="button"
									variant="outline"
									size="icon"
									disabled={isReadOnly}
									aria-label={t("campaigns.targeting.moreCars")}
									onClick={() => setCarsCount(carsCount + 1)}
								>
									<Plus />
								</Button>
							</div>
						</FormField>
						<DeliveryModeField
							value={formik.values.deliveryMode}
							readOnly={isReadOnly}
							onChange={(mode) => {
								formik.setFieldValue("deliveryMode", mode);
							}}
						/>
					</FormPanel>
				</div>
			</div>
			{isReadOnly ? null : (
				<CampaignStepActionBar>
					<Button
						type="button"
						variant="secondary"
						className="w-full sm:w-fit"
						onClick={() => {
							router.navigate({
								to: "/campaigns/$id/identity",
								params: { id: campaign.id },
							});
						}}
					>
						{t("campaigns.targeting.back")}
					</Button>
					<Button
						type="submit"
						className="w-full sm:w-fit"
						loading={isSaving}
						success={isSaved}
					>
						{t("campaigns.targeting.saveAndContinue")}
					</Button>
				</CampaignStepActionBar>
			)}
		</form>
	);
}

type ChipGroupProps = {
	items: LookupItem[];
	selected: string[];
	readOnly: boolean;
	error: string;
	onChange: (codes: string[]) => void;
};

/**
 * Lookup items as toggle chips. An added code goes at the end (click order);
 * saved codes no longer in the lookups are kept.
 */
function ChipGroup({
	items,
	selected,
	readOnly,
	error,
	onChange,
}: ChipGroupProps) {
	return (
		<div className="flex flex-col gap-2">
			<div className="flex flex-wrap gap-2">
				{items.map((item) => {
					const isSelected = selected.includes(item.id);
					return (
						<ToggleChip
							key={item.id}
							selected={isSelected}
							disabled={readOnly}
							onClick={() => {
								onChange(
									isSelected
										? selected.filter((code) => code !== item.id)
										: [...selected, item.id],
								);
							}}
						>
							{item.name}
						</ToggleChip>
					);
				})}
			</div>
			{error ? <FieldMessage message={error} /> : null}
		</div>
	);
}

type DeliveryModeFieldProps = {
	value: "" | DeliveryMode;
	readOnly: boolean;
	onChange: (mode: DeliveryMode) => void;
};

function DeliveryModeField({
	value,
	readOnly,
	onChange,
}: DeliveryModeFieldProps) {
	const { t } = useTranslation();
	const modes = [
		{ mode: "MOVING" as const, label: t("campaigns.targeting.moving") },
		{ mode: "FIXED" as const, label: t("campaigns.targeting.fixed") },
	];
	return (
		<FormField caps label={t("campaigns.targeting.deliveryMode")}>
			<div className="grid grid-cols-2 gap-2">
				{modes.map((option) => (
					<ChoiceButton
						key={option.mode}
						selected={value === option.mode}
						disabled={readOnly}
						onClick={() => {
							onChange(option.mode);
						}}
					>
						{option.label}
					</ChoiceButton>
				))}
			</div>
		</FormField>
	);
}
