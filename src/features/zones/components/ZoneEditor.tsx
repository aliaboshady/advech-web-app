import { useRouter } from "@tanstack/react-router";
import { useFormik } from "formik";
import { MapPin, TrashIcon } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { LeaveUnsavedGuard } from "@/components/Dialogs/LeaveUnsavedGuard";
import FormikTextInput from "@/components/FormikInputs/FormikTextInput";
import { PageLayout } from "@/components/PageLayout";
import { StickyActionBar } from "@/components/StickyActionBar";
import { Button } from "@/components/ui/button";
import { FormField } from "@/features/campaigns/components/Forms/FormField";
import { FormPanel } from "@/features/campaigns/components/Forms/FormPanel";
import useRequest from "@/hooks/useRequest";
import { lastListSearch } from "@/lib/last-list-search";
import { handleFormikError, isErrorResponse } from "@/lib/utils";
import { updateZone } from "../api/update-zone";
import { Zone } from "../types";
import {
	toUpdateZonePayload,
	toZoneEditDraft,
	validateZoneName,
	type ZoneDraftShape,
} from "../zone-edit";
import { zoneNameSchema } from "../zone-name-schema";
import { DeleteZoneDialog } from "./DeleteZoneDialog";
import { PointZoneEditMap } from "./PointZoneEditMap";
import { RadiusMetersInput } from "./RadiusMetersInput";
import { ZoneShapeMap } from "./ZoneShapeMap";

type Props = {
	/** The Zone as loaded; saving replaces it on screen. */
	zone: Zone;
};

/**
 * Renames, redraws or deletes one saved Zone, with the Zone drawn below the
 * form. Only a Point Zone can be redrawn.
 */
export function ZoneEditor({ zone }: Props) {
	const { t } = useTranslation();
	const router = useRouter();
	const [saved, setSaved] = useState(zone);
	const [confirmingDelete, setConfirmingDelete] = useState(false);
	// A deleted Zone has nothing left to lose, so leaving is not guarded.
	const deletedRef = useRef(false);
	const {
		request,
		isLoading: isSaving,
		isSuccess: isSaved,
	} = useRequest(updateZone);

	const formik = useFormik({
		initialValues: toZoneEditDraft(zone),
		validationSchema: zoneNameSchema,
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
				formik.resetForm({ values: toZoneEditDraft(data) });
				toast.success(t("zones.edit.saved", { name: data.name }));
			} catch (error) {
				handleFormikError(error, formik);
				if (isErrorResponse(error) && error.code === "ZONE_NOT_FOUND") {
					await router.invalidate();
				}
			}
		},
	});

	const { shape } = formik.values;
	const changeShape = (
		changes: Partial<Extract<ZoneDraftShape, { type: "Point" }>>,
	): void => {
		void formik.setValues((current) =>
			current.shape.type === "Point"
				? { ...current, shape: { ...current.shape, ...changes } }
				: current,
		);
	};
	const changeRadius = (radiusMeters: number): void => {
		changeShape({ radiusMeters });
	};

	const hasChanges = toUpdateZonePayload(saved, formik.values) !== null;
	const canSave =
		hasChanges && !validateZoneName(formik.values.name) && !isSaving;

	const isPoint = shape.type === "Point";
	return (
		<PageLayout
			breadcrumbs={[
				{
					label: t("sidebar.zones"),
					link: "/zones",
					search: lastListSearch("/zones"),
				},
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
			<form
				onSubmit={formik.handleSubmit}
				noValidate
				className="flex flex-col gap-section"
			>
				{saved.geometry.type === "Polygon" ? (
					<ZoneShapeMap
						geometry={saved.geometry}
						className="h-110 rounded-xl"
					/>
				) : shape.type === "Point" ? (
					<PointZoneEditMap
						name={saved.name}
						lat={shape.lat}
						lng={shape.lng}
						radiusMeters={shape.radiusMeters}
						onMove={changeShape}
						onRadiusChange={changeRadius}
						disabled={isSaving}
						className="h-110 rounded-xl"
					/>
				) : null}
				<FormPanel
					title={t("zones.edit.details")}
					description={isPoint ? undefined : t("zones.edit.polygonReadOnly")}
					icon={<MapPin aria-hidden="true" className="size-5" />}
				>
					<FormField
						caps
						htmlFor="name"
						label={t("zones.library.name")}
						required
					>
						<FormikTextInput
							formik={formik}
							name="name"
							dir="auto"
							disabled={isSaving}
							required
						/>
					</FormField>
					{isPoint ? (
						<FormField
							caps
							htmlFor="zone-radius"
							label={t("zones.edit.radius")}
						>
							<RadiusMetersInput
								id="zone-radius"
								label={t("campaigns.targeting.radiusFor", {
									place: saved.name,
								})}
								radiusMeters={shape.radiusMeters}
								onRadiusChange={changeRadius}
								disabled={isSaving}
							/>
						</FormField>
					) : null}
				</FormPanel>
				<StickyActionBar>
					<Button
						type="button"
						variant="secondary"
						className="w-full sm:w-fit"
						disabled={!formik.dirty || isSaving}
						onClick={() => formik.resetForm()}
					>
						{t("zones.edit.discard")}
					</Button>
					<Button
						type="submit"
						className="w-full sm:w-fit"
						loading={isSaving}
						success={isSaved}
						disabled={!canSave}
					>
						{t("zones.edit.save")}
					</Button>
				</StickyActionBar>
			</form>

			<DeleteZoneDialog
				open={confirmingDelete}
				setOpen={setConfirmingDelete}
				item={confirmingDelete ? saved : undefined}
				onDeleted={() => {
					deletedRef.current = true;
					void router.navigate({
						to: "/zones",
						search: lastListSearch("/zones"),
					});
				}}
				onNotFound={() => void router.invalidate()}
			/>

			<LeaveUnsavedGuard
				title={t("zones.edit.leave.title")}
				description={t("zones.edit.leave.description")}
				confirmLabel={t("zones.edit.leave.confirm")}
				shouldBlock={() => hasChanges && !deletedRef.current}
			/>
		</PageLayout>
	);
}
