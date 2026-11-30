import { useRouter } from "@tanstack/react-router";
import { useFormik } from "formik";
import { TrashIcon } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import * as yup from "yup";
import FormikTextInput from "@/components/FormikInputs/FormikTextInput";
import { FormSectionCard } from "@/components/FormSectionCard";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import useRequest from "@/hooks/useRequest";
import { handleFormikError, isErrorResponse } from "@/lib/utils";
import { updateZone } from "../api/update-zone";
import { Zone } from "../types";
import {
	toUpdateZonePayload,
	toZoneEditDraft,
	validateZoneName,
} from "../zone-edit";
import { DeleteZoneDialog } from "./DeleteZoneDialog";
import { LeaveUnsavedGuard } from "./LeaveUnsavedGuard";
import { ZoneShapeMap } from "./ZoneShapeMap";

const validationSchema = yup.object({
	name: yup.string().test("zone-name", (value, context) => {
		const message = validateZoneName(value ?? "");
		return message ? context.createError({ message }) : true;
	}),
});

type Props = {
	/** The Zone as loaded; saving replaces it on screen. */
	zone: Zone;
};

/** Renames or deletes one saved Zone, with the Zone drawn below the form. */
export function ZoneEditor({ zone }: Props) {
	const { t } = useTranslation();
	const router = useRouter();
	const [saved, setSaved] = useState(zone);
	const [confirmingDelete, setConfirmingDelete] = useState(false);
	// A deleted Zone has nothing left to lose, so leaving is not guarded.
	const deletedRef = useRef(false);
	const { request, isLoading: isSaving } = useRequest(updateZone);

	const formik = useFormik({
		initialValues: { name: toZoneEditDraft(zone).name },
		validationSchema,
		onSubmit: async (values) => {
			const changes = toUpdateZonePayload(saved, values);
			if (!changes) {
				return;
			}
			try {
				const { data } = await request({ id: saved.id, ...changes });
				if (!data) {
					return;
				}
				setSaved(data);
				formik.resetForm({ values: { name: data.name } });
				toast.success(t("zones.edit.saved", { name: data.name }));
			} catch (error) {
				handleFormikError(error, formik);
				if (isErrorResponse(error) && error.code === "ZONE_NOT_FOUND") {
					await router.invalidate();
				}
			}
		},
	});

	const hasChanges = toUpdateZonePayload(saved, formik.values) !== null;
	const canSave =
		hasChanges && !validateZoneName(formik.values.name) && !isSaving;

	return (
		<PageLayout
			breadcrumbs={[
				{ label: t("sidebar.zones"), link: "/zones" },
				{ label: saved.name },
			]}
			title={saved.name}
			description={t("zones.edit.appliesToCampaigns")}
			actions={
				<Button
					type="button"
					variant="destructive"
					disabled={isSaving}
					onClick={() => setConfirmingDelete(true)}
				>
					<TrashIcon aria-hidden="true" />
					{t("common.delete")}
				</Button>
			}
			className="gap-section"
		>
			<form onSubmit={formik.handleSubmit} noValidate>
				<FormSectionCard
					title={t("zones.edit.details")}
					footer={
						<>
							<Button
								type="button"
								variant="secondary"
								disabled={!formik.dirty || isSaving}
								onClick={() => formik.resetForm()}
							>
								{t("zones.edit.discard")}
							</Button>
							<Button type="submit" disabled={!canSave}>
								{t("zones.edit.save")}
							</Button>
						</>
					}
				>
					<FormikTextInput
						formik={formik}
						name="name"
						label={t("zones.library.name")}
						dir="auto"
						disabled={isSaving}
						required
					/>
				</FormSectionCard>
			</form>

			<div className="flex flex-col gap-stack">
				<ZoneShapeMap geometry={saved.geometry} name={saved.name} />
				{saved.geometry.type === "Polygon" ? (
					<p className="text-body-md text-muted-foreground">
						{t("zones.edit.polygonReadOnly")}
					</p>
				) : null}
			</div>

			<DeleteZoneDialog
				open={confirmingDelete}
				setOpen={setConfirmingDelete}
				item={confirmingDelete ? saved : undefined}
				onDeleted={() => {
					deletedRef.current = true;
					void router.navigate({ to: "/zones" });
				}}
				onNotFound={() => void router.invalidate()}
			/>

			<LeaveUnsavedGuard
				shouldBlock={() => hasChanges && !deletedRef.current}
			/>
		</PageLayout>
	);
}
