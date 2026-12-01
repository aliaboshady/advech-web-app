import { FormikProps } from "formik";
import { useTranslation } from "react-i18next";
import { Objective } from "@/features/Objectives/types";
import { CampaignDetailsFormValues } from "../../build-campaign-details-payload";
import { ChoiceButton } from "./ChoiceButton";
import { FormField } from "./FormField";

type Props = {
	formik: FormikProps<CampaignDetailsFormValues>;
	objectives: Objective[];
	readOnly?: boolean;
};

/**
 * One Objective for the Campaign. The chosen one uses the soft orange selection.
 */
export function PrimaryObjective({
	formik,
	objectives,
	readOnly = false,
}: Props) {
	const { t } = useTranslation();
	const error = formik.touched.objectiveCode
		? formik.errors.objectiveCode
		: undefined;
	return (
		<FormField caps label={t("campaigns.identity.objective")} error={error}>
			<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
				{objectives.map((option) => {
					const isSelected = formik.values.objectiveCode === option.id;
					return (
						<ChoiceButton
							key={option.id}
							selected={isSelected}
							disabled={readOnly}
							className="h-auto w-full flex-col items-start gap-1 px-4 py-3 whitespace-normal text-start"
							onClick={() => {
								formik.setFieldValue("objectiveCode", option.id);
								formik.setFieldTouched("objectiveCode", true, false);
							}}
						>
							<span className="text-body-md font-medium">{option.name}</span>
							{option.description ? (
								<span className="text-body-md font-normal text-muted-foreground">
									{option.description}
								</span>
							) : null}
						</ChoiceButton>
					);
				})}
			</div>
		</FormField>
	);
}
