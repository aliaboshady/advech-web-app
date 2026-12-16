import { useFormik } from "formik";
import { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import FormikTextInput from "@/components/FormikInputs/FormikTextInput";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import useRequest from "@/hooks/useRequest";
import { handleFormikError, isErrorResponse } from "@/lib/utils";
import { updateZone } from "../api/update-zone";
import { ZoneRef } from "../types";
import { toRenameZonePayload, validateZoneName } from "../zone-edit";
import { zoneNameSchema } from "../zone-name-schema";

type Props = {
	zone: ZoneRef;
	onClose: () => void;
	/** Runs with the saved name, to relabel the Zone on screen. */
	onRenamed: (zone: ZoneRef) => void;
	/** Runs when the Zone was already gone, to drop it from the screen. */
	onNotFound: (zone: ZoneRef) => void;
};

/** Renames a saved Zone without opening its edit screen. */
export function RenameZoneDialog({
	zone,
	onClose,
	onRenamed,
	onNotFound,
}: Props) {
	const { t } = useTranslation();
	const {
		request,
		isLoading: isSaving,
		isSuccess: isSaved,
	} = useRequest(updateZone);

	const formik = useFormik({
		initialValues: { name: zone.name },
		validationSchema: zoneNameSchema,
		onSubmit: async (values) => {
			const changes = toRenameZonePayload(zone.name, values.name);
			if (!changes) {
				return;
			}
			try {
				const { data } = await request({ id: zone.id, ...changes });
				if (!data) {
					return;
				}
				toast.success(t("zones.edit.saved", { name: data.name }));
				onRenamed({ id: data.id, name: data.name });
				onClose();
			} catch (error) {
				handleFormikError(error, formik);
				if (isErrorResponse(error) && error.code === "ZONE_NOT_FOUND") {
					onNotFound(zone);
					onClose();
				}
			}
		},
	});

	const canSave =
		toRenameZonePayload(zone.name, formik.values.name) !== null &&
		!validateZoneName(formik.values.name) &&
		!isSaving;

	// The dialog is portalled, but React still bubbles its submit to any form
	// around the component, which must not be saved along with the name.
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.stopPropagation();
		formik.handleSubmit(event);
	};

	return (
		<Dialog
			open
			onOpenChange={(open) => {
				// Escape or a click outside must not drop a rename in flight.
				if (!open && !isSaving) {
					onClose();
				}
			}}
		>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						{t("campaigns.targeting.manageZones.renameTitle", {
							name: zone.name,
						})}
					</DialogTitle>
					<DialogDescription>
						{t("zones.edit.appliesToCampaigns")}
					</DialogDescription>
				</DialogHeader>
				<form onSubmit={submit} noValidate className="flex flex-col gap-6">
					<FormikTextInput
						formik={formik}
						name="name"
						label={t("zones.library.name")}
						dir="auto"
						disabled={isSaving}
						required
					/>
					<DialogFooter>
						<DialogClose asChild>
							<Button type="button" variant="secondary" disabled={isSaving}>
								{t("common.cancel")}
							</Button>
						</DialogClose>
						<Button
							type="submit"
							loading={isSaving}
							success={isSaved}
							disabled={!canSave}
						>
							{t("zones.edit.save")}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
