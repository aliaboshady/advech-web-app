import { FormikProps } from "formik";
import { useTranslation } from "react-i18next";
import FormikTextInput from "@/components/FormikInputs/FormikTextInput";
import { CAPS_LABEL_CLASSES } from "@/components/inputs/TextInput";
import { ToggleChip } from "@/components/inputs/ToggleChip";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { resolveErrorMessage } from "@/lib/error-messages";
import { ErrorResponse } from "@/types";
import { catalogDocumentTypes } from "../catalog-document-types";
import { documentTypeLabel } from "../document-type-label";
import { RejectionReasonFormValues } from "../types";

type RejectionReasonFormFieldsProps = {
	readonly formik: FormikProps<RejectionReasonFormValues>;
	readonly isEditing: boolean;
	readonly isSaving: boolean;
	readonly formError: ErrorResponse | null;
	readonly onClose: () => void;
};

function toggleDocumentType(
	selectedKeys: readonly string[],
	key: string,
): string[] {
	if (selectedKeys.includes(key)) {
		return selectedKeys.filter((item) => item !== key);
	}
	return [...selectedKeys, key];
}

/** The create and edit fields. The key is locked after creation. */
export function RejectionReasonFormFields({
	formik,
	isEditing,
	isSaving,
	formError,
	onClose,
}: RejectionReasonFormFieldsProps) {
	const { t, i18n } = useTranslation();
	const documentTypes = catalogDocumentTypes(formik.values.documentTypeKeys);
	return (
		<form onSubmit={formik.handleSubmit} className="flex flex-col gap-stack">
			<FormikTextInput
				formik={formik}
				name="key"
				labelClassName={CAPS_LABEL_CLASSES}
				label={t("admin.rejectionReasons.key")}
				dir="ltr"
				disabled={isEditing}
				required={!isEditing}
				autoComplete="off"
			/>
			<FormikTextInput
				formik={formik}
				name="labelAr"
				labelClassName={CAPS_LABEL_CLASSES}
				label={t("admin.rejectionReasons.labelAr")}
				dir="rtl"
				required
				autoComplete="off"
			/>
			<FormikTextInput
				formik={formik}
				name="labelEn"
				labelClassName={CAPS_LABEL_CLASSES}
				label={t("admin.rejectionReasons.labelEn")}
				dir="ltr"
				required
				autoComplete="off"
			/>
			<fieldset className="flex min-w-0 flex-col gap-2">
				<legend className={CAPS_LABEL_CLASSES}>
					{t("admin.rejectionReasons.documentTypes")}
				</legend>
				<p className="text-body-md text-muted-foreground">
					{t("admin.rejectionReasons.documentTypesHint")}
				</p>
				<div className="flex flex-wrap gap-2">
					{documentTypes.map((key) => (
						<ToggleChip
							key={key}
							selected={formik.values.documentTypeKeys.includes(key)}
							// Taking focus would blur the field above, whose error then shifts
							// the chips out from under the pointer and loses the click.
							onMouseDown={(event) => event.preventDefault()}
							onClick={() =>
								formik.setFieldValue(
									"documentTypeKeys",
									toggleDocumentType(formik.values.documentTypeKeys, key),
								)
							}
						>
							{documentTypeLabel(key, t)}
						</ToggleChip>
					))}
				</div>
			</fieldset>
			{formError ? (
				<p
					className="rounded-md bg-destructive-soft px-3 py-2 text-body-md text-destructive-soft-foreground"
					role="alert"
				>
					{resolveErrorMessage(formError, i18n.language)}
				</p>
			) : null}
			<DialogFooter>
				<Button type="button" variant="outline" onClick={onClose}>
					{t("common.cancel")}
				</Button>
				<Button type="submit" disabled={isSaving}>
					{isSaving
						? t("admin.rejectionReasons.saving")
						: isEditing
							? t("admin.rejectionReasons.save")
							: t("admin.rejectionReasons.create")}
				</Button>
			</DialogFooter>
		</form>
	);
}
