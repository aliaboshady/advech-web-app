import { FormikProps } from "formik";
import { useTranslation } from "react-i18next";
import TextInput from "@/components/inputs/TextInput";
import { ToggleChip } from "@/components/inputs/ToggleChip";
import { SchedulePresetOption } from "@/features/lookups/types";
import { TargetingFormValues } from "../../build-campaign-targeting-payload";
import { FormField } from "./FormField";

const WEEKDAYS = [
	{ day: 1, labelKey: "campaigns.targeting.days.monday" },
	{ day: 2, labelKey: "campaigns.targeting.days.tuesday" },
	{ day: 3, labelKey: "campaigns.targeting.days.wednesday" },
	{ day: 4, labelKey: "campaigns.targeting.days.thursday" },
	{ day: 5, labelKey: "campaigns.targeting.days.friday" },
	{ day: 6, labelKey: "campaigns.targeting.days.saturday" },
	{ day: 7, labelKey: "campaigns.targeting.days.sunday" },
] as const;

type Props = {
	formik: FormikProps<TargetingFormValues>;
	schedulePresets: SchedulePresetOption[];
	readOnly: boolean;
	fieldError: (name: keyof TargetingFormValues) => string;
};

function choosePreset(
	formik: FormikProps<TargetingFormValues>,
	code: string,
): void {
	formik.setValues({
		...formik.values,
		daypartingKind: "preset",
		daypartingEdited: true,
		schedulePresetCode: code,
		daypartName: "",
	});
}

function chooseCustomWindow(formik: FormikProps<TargetingFormValues>): void {
	if (formik.values.daypartingKind === "custom") {
		return;
	}
	formik.setValues({
		...formik.values,
		daypartingKind: "custom",
		daypartingEdited: true,
		schedulePresetCode: "",
	});
}

function markCustom(
	formik: FormikProps<TargetingFormValues>,
	patch: Partial<TargetingFormValues>,
): void {
	formik.setValues({
		...formik.values,
		...patch,
		daypartingKind: "custom",
		daypartingEdited: true,
		schedulePresetCode: "",
	});
}

/**
 * Dayparting as a grid of preset chips plus "Custom window"; the custom window
 * opens days, times and a name. Ends with the window the Campaign will keep. Preset and custom
 * are never sent together.
 */
export function DaypartingFields({
	formik,
	schedulePresets,
	readOnly,
	fieldError,
}: Props) {
	const { t } = useTranslation();
	const kind = formik.values.daypartingKind;
	const selectedPreset = schedulePresets.find(
		(preset) => preset.id === formik.values.schedulePresetCode,
	);
	// The Campaign keeps its own copy of the window (GLOSSARY: Dayparting), so
	// show that; only a preset picked in this session shows the preset's window.
	const shownWindow =
		kind === "preset" && formik.values.daypartingEdited && selectedPreset
			? selectedPreset
			: formik.values;
	const shownDays = shownWindow.days
		.map((day) => {
			const weekday = WEEKDAYS.find((item) => item.day === day);
			return weekday ? t(weekday.labelKey) : "";
		})
		.filter((label) => label.length > 0)
		.join(", ");
	const hasDaypartingWindow = Boolean(
		kind && shownDays && shownWindow.startTime && shownWindow.endTime,
	);
	return (
		<>
			<FormField
				caps
				label={t("campaigns.targeting.schedulePreset")}
				error={fieldError("daypartingKind") || fieldError("schedulePresetCode")}
			>
				<div className="grid grid-cols-2 gap-2">
					{schedulePresets.map((preset) => (
						<ToggleChip
							key={preset.id}
							selected={kind === "preset" && preset.id === selectedPreset?.id}
							disabled={readOnly}
							className="rounded-md"
							onClick={() => choosePreset(formik, preset.id)}
						>
							{preset.name}
						</ToggleChip>
					))}
					<ToggleChip
						selected={kind === "custom"}
						disabled={readOnly}
						className="rounded-md"
						onClick={() => chooseCustomWindow(formik)}
					>
						{t("campaigns.targeting.customWindow")}
					</ToggleChip>
				</div>
			</FormField>
			{kind === "custom" ? (
				<div className="flex flex-col gap-stack">
					<FormField
						caps
						label={t("campaigns.targeting.daysLabel")}
						error={fieldError("days")}
					>
						<div className="flex flex-wrap gap-1.5">
							{WEEKDAYS.map((weekday) => {
								const isSelected = formik.values.days.includes(weekday.day);
								return (
									<ToggleChip
										key={weekday.day}
										selected={isSelected}
										disabled={readOnly}
										className="px-2.5"
										onClick={() => {
											const selected = isSelected
												? formik.values.days.filter(
														(day) => day !== weekday.day,
													)
												: [...formik.values.days, weekday.day].sort(
														(left, right) => left - right,
													);
											markCustom(formik, { days: selected });
										}}
									>
										{t(weekday.labelKey)}
									</ToggleChip>
								);
							})}
						</div>
					</FormField>
					<div className="grid grid-cols-2 gap-stack">
						<TextInput
							name="startTime"
							type="time"
							label={t("campaigns.targeting.startTime")}
							value={formik.values.startTime}
							disabled={readOnly}
							onChange={(event) => {
								markCustom(formik, {
									startTime: event.target.value.slice(0, 5),
								});
							}}
							error={fieldError("startTime")}
						/>
						<TextInput
							name="endTime"
							type="time"
							label={t("campaigns.targeting.endTime")}
							value={formik.values.endTime}
							disabled={readOnly}
							onChange={(event) => {
								markCustom(formik, {
									endTime: event.target.value.slice(0, 5),
								});
							}}
							error={fieldError("endTime")}
						/>
					</div>
					<TextInput
						name="daypartName"
						label={t("campaigns.targeting.daypartName")}
						placeholder={t("campaigns.targeting.daypartNamePlaceholder")}
						value={formik.values.daypartName}
						disabled={readOnly}
						onChange={(event) => {
							markCustom(formik, { daypartName: event.target.value });
						}}
						error={fieldError("daypartName")}
					/>
				</div>
			) : null}
			<div className="flex items-start justify-between gap-4 border-t border-border pt-4 text-body-md">
				<span className="text-muted-foreground">
					{t("campaigns.targeting.window")}
				</span>
				{hasDaypartingWindow ? (
					<span className="text-end">
						<span className="block tabular-nums">
							{shownWindow.startTime} – {shownWindow.endTime}
						</span>
						<span className="block text-muted-foreground">{shownDays}</span>
					</span>
				) : (
					<span className="text-muted-foreground">
						{t("campaigns.targeting.notSet")}
					</span>
				)}
			</div>
		</>
	);
}
