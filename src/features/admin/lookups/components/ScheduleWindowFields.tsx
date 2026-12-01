import { FormikProps } from "formik";
import { useTranslation } from "react-i18next";
import TextInput, { CAPS_LABEL_CLASSES } from "@/components/inputs/TextInput";
import { ToggleChip } from "@/components/inputs/ToggleChip";
import { FieldMessage } from "@/features/campaigns/components/Forms/FieldMessage";
import { cn } from "@/lib/utils";
import { SchedulePresetFormValues } from "../build-schedule-preset-request";
import {
	isTimeOfDay,
	SCHEDULE_WEEKDAYS,
	windowCrossesMidnight,
} from "../schedule-window";

type ScheduleWindowFieldsProps = {
	readonly formik: FormikProps<SchedulePresetFormValues>;
};

async function toggleDay(
	formik: FormikProps<SchedulePresetFormValues>,
	day: number,
): Promise<void> {
	const isSelected = formik.values.days.includes(day);
	const days = isSelected
		? formik.values.days.filter((item) => item !== day)
		: [...formik.values.days, day].sort((left, right) => left - right);
	await formik.setFieldValue("days", days);
	await formik.setFieldTouched("days", true, false);
}

function timeError(
	formik: FormikProps<SchedulePresetFormValues>,
	name: "startTime" | "endTime",
): string {
	const error = formik.errors[name];
	if (!formik.touched[name] || typeof error !== "string") {
		return "";
	}
	return error;
}

/** Weekday selector and start and end times for a Schedule Preset. */
export function ScheduleWindowFields({ formik }: ScheduleWindowFieldsProps) {
	const { t } = useTranslation();
	const { startTime, endTime } = formik.values;
	const crossesMidnight =
		isTimeOfDay(startTime) &&
		isTimeOfDay(endTime) &&
		windowCrossesMidnight({ startTime, endTime });
	const daysError =
		formik.touched.days && typeof formik.errors.days === "string"
			? formik.errors.days
			: "";
	return (
		<div className="flex flex-col gap-stack">
			<fieldset className="flex min-w-0 flex-col gap-2">
				<legend className={cn(CAPS_LABEL_CLASSES, "mb-2")}>
					{t("admin.lookups.daysLabel")}
				</legend>
				<div className="flex flex-wrap gap-2">
					{SCHEDULE_WEEKDAYS.map((weekday) => (
						<ToggleChip
							key={weekday.day}
							selected={formik.values.days.includes(weekday.day)}
							// Taking focus would blur the field above, whose error then shifts
							// the chips out from under the pointer and loses the click.
							onMouseDown={(event) => event.preventDefault()}
							onClick={() => toggleDay(formik, weekday.day)}
						>
							{t(weekday.labelKey)}
						</ToggleChip>
					))}
				</div>
				<FieldMessage message={daysError} />
			</fieldset>
			<div className="grid gap-4 sm:grid-cols-2">
				<TextInput
					name="startTime"
					labelClassName={CAPS_LABEL_CLASSES}
					type="time"
					label={t("admin.lookups.startTime")}
					value={startTime}
					onChange={(event) => {
						void formik.setFieldValue(
							"startTime",
							event.target.value.slice(0, 5),
						);
					}}
					onBlur={() => {
						void formik.setFieldTouched("startTime", true);
					}}
					error={timeError(formik, "startTime")}
				/>
				<TextInput
					name="endTime"
					labelClassName={CAPS_LABEL_CLASSES}
					type="time"
					label={t("admin.lookups.endTime")}
					value={endTime}
					onChange={(event) => {
						void formik.setFieldValue(
							"endTime",
							event.target.value.slice(0, 5),
						);
					}}
					onBlur={() => {
						void formik.setFieldTouched("endTime", true);
					}}
					error={timeError(formik, "endTime")}
				/>
			</div>
			{crossesMidnight ? (
				<p className="text-body-md text-muted-foreground">
					{t("admin.lookups.crossesMidnight")}
				</p>
			) : null}
		</div>
	);
}
