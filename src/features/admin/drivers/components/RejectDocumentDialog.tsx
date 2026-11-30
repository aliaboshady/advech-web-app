import { useFormik } from "formik";
import { useTranslation } from "react-i18next";
import FormikTextInput from "@/components/FormikInputs/FormikTextInput";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	REVIEW_REASON_MAX_LENGTH,
	reviewReasonValidationSchema,
} from "@/features/admin/advertisers/review-reason";

type RejectDocumentDialogProps = {
	readonly documentName: string;
	readonly isSubmitting: boolean;
	readonly onClose: () => void;
	readonly onSubmit: (reason: string) => Promise<void>;
};

/** Asks for the reason the Driver will read when a Document is rejected. */
export function RejectDocumentDialog({
	documentName,
	isSubmitting,
	onClose,
	onSubmit,
}: RejectDocumentDialogProps) {
	const { t } = useTranslation();
	const formik = useFormik({
		initialValues: { reason: "" },
		validationSchema: reviewReasonValidationSchema,
		onSubmit: async (values) => {
			await onSubmit(values.reason.trim());
		},
	});
	const trimmedLength = formik.values.reason.trim().length;
	return (
		<Dialog
			open
			onOpenChange={(isOpen) => {
				if (!isOpen && !isSubmitting) {
					onClose();
				}
			}}
		>
			<DialogContent className="sm:max-w-106.25 w-[calc(100%-2rem)] gap-6">
				<DialogHeader>
					<DialogTitle className="wrap-break-word">
						{t("admin.drivers.detail.rejectDocumentTitle", {
							name: documentName,
						})}
					</DialogTitle>
					<DialogDescription>
						{t("admin.drivers.detail.rejectDocumentDescription")}
					</DialogDescription>
				</DialogHeader>
				<form
					onSubmit={formik.handleSubmit}
					className="flex flex-col gap-stack"
				>
					<FormikTextInput
						formik={formik}
						name="reason"
						label={t("admin.drivers.detail.reason")}
						required
						isTextArea
						textAreaClassName="h-28 min-h-28"
						autoComplete="off"
					/>
					<p className="text-body-md text-muted-foreground">
						{t("admin.drivers.detail.reasonCount", {
							count: trimmedLength,
							max: REVIEW_REASON_MAX_LENGTH,
						})}
					</p>
					<DialogFooter className="flex flex-row justify-center gap-2">
						<Button
							type="button"
							variant="secondary"
							className="flex-1"
							onClick={onClose}
							disabled={isSubmitting}
						>
							{t("common.cancel")}
						</Button>
						<Button
							type="submit"
							className="flex-1"
							variant="destructive"
							disabled={isSubmitting}
						>
							{isSubmitting
								? t("admin.drivers.detail.acting")
								: t("admin.drivers.detail.rejectDocument")}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
