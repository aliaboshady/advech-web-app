import { useFormik } from "formik";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import useRequest from "@/hooks/useRequest";
import { cn, handleFormikError, isErrorResponse } from "@/lib/utils";
import { BackendResponse, ErrorResponse } from "@/types";
import { createRejectionReason } from "../api/create-rejection-reason";
import { updateRejectionReason } from "../api/update-rejection-reason";
import {
	buildCreateRejectionReasonBody,
	buildUpdateRejectionReasonBody,
} from "../build-rejection-reason-request";
import {
	rejectionReasonKeyIssue,
	rejectionReasonKeyMessageKey,
} from "../rejection-reason-key";
import { rejectionReasonValidationSchema } from "../rejection-reason-validation";
import { CatalogRejectionReason, RejectionReasonFormValues } from "../types";
import { RejectionReasonFormFields } from "./RejectionReasonFormFields";

const TAKEN_KEY = "REJECTION_REASON_KEY_TAKEN";

export type RejectionReasonEditor =
	| { readonly mode: "create" }
	| { readonly mode: "edit"; readonly reason: CatalogRejectionReason };

type RejectionReasonFormProps = {
	readonly editor: RejectionReasonEditor | null;
	readonly onClose: () => void;
	readonly onSaved: () => Promise<void>;
};

function initialValues(
	editor: RejectionReasonEditor | null,
): RejectionReasonFormValues {
	if (editor?.mode !== "edit") {
		return {
			key: "",
			labelAr: "",
			labelEn: "",
			documentTypeKeys: [],
		};
	}
	return {
		key: editor.reason.key,
		labelAr: editor.reason.labelAr,
		labelEn: editor.reason.labelEn,
		documentTypeKeys: [...editor.reason.documentTypeKeys],
	};
}

/** Create or edit dialog. The key is locked after creation. */
export function RejectionReasonForm({
	editor,
	onClose,
	onSaved,
}: RejectionReasonFormProps) {
	const { t } = useTranslation();
	const [formError, setFormError] = useState<ErrorResponse | null>(null);
	const isEditing = editor?.mode === "edit";
	const { request: requestCreate, isLoading: isCreating } = useRequest<
		Parameters<typeof createRejectionReason>[0],
		BackendResponse<CatalogRejectionReason>
	>(createRejectionReason, { showErrorToast: false });
	const { request: requestUpdate, isLoading: isUpdating } = useRequest<
		Parameters<typeof updateRejectionReason>[0],
		BackendResponse<CatalogRejectionReason>
	>(updateRejectionReason, { showErrorToast: false });
	const isSaving = isCreating || isUpdating;
	const formik = useFormik<RejectionReasonFormValues>({
		initialValues: initialValues(editor),
		enableReinitialize: true,
		validationSchema: rejectionReasonValidationSchema(
			isEditing ? "edit" : "create",
		),
		onSubmit: async (values) => {
			setFormError(null);
			try {
				if (isEditing && editor?.mode === "edit") {
					await requestUpdate({
						key: editor.reason.key,
						body: buildUpdateRejectionReasonBody(values),
					});
				} else {
					const body = buildCreateRejectionReasonBody(values);
					if (body === null) {
						const issue = rejectionReasonKeyIssue(values.key.trim());
						if (issue !== null) {
							formik.setFieldError("key", rejectionReasonKeyMessageKey(issue));
						}
						return;
					}
					await requestCreate(body);
				}
				await onSaved();
			} catch (submitError) {
				if (isErrorResponse(submitError) && submitError.code === TAKEN_KEY) {
					formik.setFieldTouched("key", true, false);
					formik.setFieldError("key", TAKEN_KEY);
					return;
				}
				if (isErrorResponse(submitError)) {
					setFormError(submitError);
				}
				handleFormikError(submitError, formik);
			}
		},
	});
	return (
		<Dialog
			open={editor !== null}
			onOpenChange={(isOpen) => {
				if (!isOpen) {
					setFormError(null);
					onClose();
				}
			}}
		>
			<DialogContent className={cn("max-h-dvh overflow-y-auto sm:max-w-lg")}>
				<DialogHeader>
					<DialogTitle>
						{isEditing
							? t("admin.rejectionReasons.editTitle")
							: t("admin.rejectionReasons.createTitle")}
					</DialogTitle>
					<DialogDescription>
						{isEditing
							? t("admin.rejectionReasons.keyLocked")
							: t("admin.rejectionReasons.keyHint")}
					</DialogDescription>
				</DialogHeader>
				<RejectionReasonFormFields
					formik={formik}
					isEditing={isEditing}
					isSaving={isSaving}
					formError={formError}
					onClose={onClose}
				/>
			</DialogContent>
		</Dialog>
	);
}
