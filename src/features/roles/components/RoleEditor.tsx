import { Link, useRouter } from "@tanstack/react-router";
import { useFormik } from "formik";
import { Copy, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import { LeaveUnsavedGuard } from "@/components/Dialogs/LeaveUnsavedGuard";
import FormikTextInput from "@/components/FormikInputs/FormikTextInput";
import { CAPS_LABEL_CLASSES } from "@/components/inputs/TextInput";
import { StickyActionBar } from "@/components/StickyActionBar";
import { Button } from "@/components/ui/button";
import type { AdminAccess } from "@/features/access/admin-access";
import { isPermissionDenied } from "@/features/access/is-permission-denied";
import { requestSessionRefresh } from "@/features/users/refresh-session";
import useRequest from "@/hooks/useRequest";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse } from "@/types";
import { createRole } from "../api/create-role";
import { updateRole } from "../api/update-role";
import {
	buildCreateRolePayload,
	buildUpdateRolePayload,
} from "../build-role-payload";
import { lacksDriversRead } from "../permission-groups";
import {
	duplicateName,
	isRoleChanged,
	removesOwnRolesManage,
} from "../role-draft";
import { roleValidationSchema } from "../role-validation";
import { Permission, Role, RoleFormValues, UpdateRoleInput } from "../types";
import { DeleteRoleDialog } from "./DeleteRoleDialog";
import { PermissionPicker } from "./PermissionPicker";

type RoleEditorProps = {
	readonly roles: readonly Role[];
	readonly permissions: readonly Permission[];
	readonly access: AdminAccess | null;
	/** Null while writing a new Role. */
	readonly existingRole: Role | null;
	/** The Role a new one starts as a copy of. */
	readonly copyOf?: Role | null;
};

/**
 * One Role, open for editing. Nothing is sent until Save; leaving with changes
 * asks first. Key it by Role so one Role's edits never carry to another.
 */
export function RoleEditor({
	roles,
	permissions,
	access,
	existingRole,
	copyOf = null,
}: RoleEditorProps) {
	const { t, i18n } = useTranslation();
	const router = useRouter();
	const [formError, setFormError] = useState("");
	const [confirmingSave, setConfirmingSave] = useState(false);
	const [deleting, setDeleting] = useState(false);
	// Set once the Role is created or deleted, so moving on doesn't ask.
	const finished = useRef(false);
	const {
		request: requestCreate,
		isLoading: isCreating,
		isSuccess: isCreated,
	} = useRequest<RoleFormValues, BackendResponse<Role>>(
		(values) => createRole(buildCreateRolePayload(values)),
		{
			showErrorToast: false,
		},
	);
	const {
		request: requestUpdate,
		isLoading: isUpdating,
		isSuccess: isUpdated,
	} = useRequest<UpdateRoleInput, BackendResponse<Role>>(updateRole, {
		showErrorToast: false,
	});
	const isSaving = isCreating || isUpdating;
	const isHeld =
		access?.roles.some((role) => role.id === existingRole?.id) ?? false;

	function startingValues(): RoleFormValues {
		const source = existingRole ?? copyOf;
		const values = {
			name: source?.name ?? "",
			description: source?.description ?? "",
			permissions: [...(source?.permissions ?? [])],
		};
		if (existingRole || !copyOf) {
			return values;
		}
		const name = duplicateName(
			copyOf.name,
			roles.map((role) => role.name),
			(original, attempt) =>
				attempt === 1
					? t("admin.roles.copyName", { name: original })
					: t("admin.roles.copyNameNumbered", {
							name: original,
							number: attempt,
						}),
		);
		return { ...values, name };
	}

	const formik = useFormik<RoleFormValues>({
		initialValues: startingValues(),
		validationSchema: roleValidationSchema,
		onSubmit: async (values) => {
			setFormError("");
			try {
				if (existingRole) {
					const payload = buildUpdateRolePayload(values);
					await requestUpdate({ id: existingRole.id, payload });
					formik.resetForm({
						values: { ...payload, description: payload.description ?? "" },
					});
					toast.success(t("admin.roles.saved", { name: payload.name }));
					// A Role this Admin holds changes what they may do.
					if (isHeld) {
						requestSessionRefresh();
					} else {
						await router.invalidate();
					}
					return;
				}
				const created = await requestCreate(values);
				finished.current = true;
				toast.success(t("admin.roles.saved", { name: values.name.trim() }));
				await (created.data
					? router.navigate({
							to: "/admin/roles/$id",
							params: { id: created.data.id },
						})
					: router.navigate({ to: "/admin/roles" }));
			} catch (error) {
				if (!isErrorResponse(error) || isPermissionDenied(error)) {
					return;
				}
				if (error.code === "ROLE_NAME_TAKEN") {
					formik.setFieldTouched("name", true, false);
					formik.setFieldError("name", "ROLE_NAME_TAKEN");
					return;
				}
				setFormError(resolveErrorMessage(error, i18n.language));
			}
		},
	});
	const changed = isRoleChanged(formik.values, formik.initialValues);

	function save(event: React.FormEvent) {
		event.preventDefault();
		// Enter submits the form even while there is no Save button.
		if (existingRole && !changed) {
			return;
		}
		if (
			existingRole &&
			removesOwnRolesManage(
				access,
				roles,
				existingRole.id,
				formik.values.permissions,
			)
		) {
			setConfirmingSave(true);
			return;
		}
		void formik.submitForm();
	}

	function discard() {
		setFormError("");
		if (existingRole) {
			formik.resetForm();
			return;
		}
		finished.current = true;
		void router.navigate({ to: "/admin/roles" });
	}

	async function afterDelete() {
		finished.current = true;
		if (isHeld) {
			requestSessionRefresh();
		}
		await router.navigate({ to: "/admin/roles", replace: true });
	}

	return (
		<>
			<form onSubmit={save} noValidate className="flex flex-col">
				<div className="flex flex-col gap-section p-4 md:p-6">
					<div className="flex flex-wrap items-start justify-between gap-3">
						<div className="flex min-w-0 flex-col gap-1">
							<h2 className="break-words text-headline-md">
								{existingRole?.name ?? t("admin.roles.newRole")}
							</h2>
							<p className="text-body-md text-muted-foreground">
								{existingRole
									? t("admin.roles.adminCount", {
											count: existingRole.adminCount,
										})
									: t("admin.roles.notSaved")}
							</p>
						</div>
						{existingRole ? (
							<div className="flex flex-wrap gap-2">
								<Button asChild variant="outline" size="sm">
									<Link
										to="/admin/roles/new"
										search={{ from: existingRole.id }}
									>
										<Copy aria-hidden="true" />
										{t("admin.roles.duplicate")}
									</Link>
								</Button>
								<Button
									type="button"
									variant="destructive"
									size="sm"
									onClick={() => setDeleting(true)}
								>
									<Trash2 aria-hidden="true" />
									{t("admin.roles.delete")}
								</Button>
							</div>
						) : null}
					</div>
					<div className="flex max-w-xl flex-col gap-stack">
						<FormikTextInput
							formik={formik}
							name="name"
							labelClassName={CAPS_LABEL_CLASSES}
							label={t("admin.roles.name")}
							placeholder={t("admin.roles.namePlaceholder")}
							autoFocus={existingRole === null}
							required
						/>
						<FormikTextInput
							formik={formik}
							name="description"
							labelClassName={CAPS_LABEL_CLASSES}
							label={t("admin.roles.description")}
							placeholder={t("admin.roles.descriptionPlaceholder")}
							isTextArea
							textAreaClassName="h-24 min-h-24"
						/>
					</div>
					{lacksDriversRead(formik.values.permissions) ? (
						<p
							role="status"
							className="rounded-md bg-warning-soft px-3 py-2 text-body-md text-warning-soft-foreground"
						>
							{t("admin.roles.driversReadWarning")}
						</p>
					) : null}
				</div>
				<PermissionPicker
					catalog={permissions}
					selectedKeys={formik.values.permissions}
					onChange={(keys) => {
						formik.setFieldValue("permissions", keys);
					}}
				/>
				{existingRole === null || changed ? (
					<StickyActionBar className="mx-0 mb-0 rounded-b-xl bg-card px-4 md:px-6 lg:rounded-es-none">
						<Button
							type="button"
							variant="secondary"
							disabled={isSaving}
							onClick={discard}
						>
							{t("admin.roles.discard")}
						</Button>
						{formError ? (
							// The bar stacks bottom-up on phones; keep the error above Save.
							<p
								className="order-last rounded-md bg-destructive-soft px-3 py-2 text-body-md text-destructive-soft-foreground sm:order-none"
								role="alert"
							>
								{formError}
							</p>
						) : null}
						<Button
							type="submit"
							loading={isSaving}
							success={isCreated || isUpdated}
						>
							{t("admin.roles.save")}
						</Button>
					</StickyActionBar>
				) : null}
			</form>
			<LeaveUnsavedGuard
				// A copy is unsaved work even before it is touched.
				shouldBlock={() => !finished.current && (changed || copyOf !== null)}
				title={t("admin.roles.leave.title")}
				description={t("admin.roles.leave.description")}
				confirmLabel={t("admin.roles.leave.confirm")}
			/>
			<ConfirmationDialog
				open={confirmingSave}
				setOpen={setConfirmingSave}
				title={t("admin.roles.ownAccessTitle")}
				description={t("admin.roles.ownAccessWarning")}
				confirmLabel={t("admin.roles.save")}
				destructive
				onAction={() => formik.submitForm()}
			/>
			{existingRole ? (
				<DeleteRoleDialog
					role={existingRole}
					open={deleting}
					onOpenChange={setDeleting}
					removesOwnAccess={removesOwnRolesManage(
						access,
						roles,
						existingRole.id,
						null,
					)}
					onDeleted={afterDelete}
				/>
			) : null}
		</>
	);
}
