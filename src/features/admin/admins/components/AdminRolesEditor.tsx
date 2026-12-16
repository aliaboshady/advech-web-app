import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import { ToggleTile } from "@/components/inputs/ToggleTile";
import { Button } from "@/components/ui/button";
import type { RoleLabel } from "@/features/access/admin-access";
import type { Role } from "@/features/roles/types";
import { ActionError } from "../../components/ActionError";
import { roleChange } from "../role-selection";

type AdminRolesEditorProps = {
	readonly isSuperAdmin: boolean;
	/** The Roles the Admin holds now. */
	readonly held: readonly RoleLabel[];
	/** Every Role that can be given; null until loaded. */
	readonly roles: readonly Role[] | null;
	readonly selected: readonly string[];
	readonly isLoading: boolean;
	readonly isSaving: boolean;
	readonly loadError: string | null;
	readonly saveError: string | null;
	readonly onToggle: (id: string) => void;
	readonly onSave: () => void;
	readonly onCancel: () => void;
};

/** Ticks the Roles an Admin should hold, then saves the whole set once. */
export function AdminRolesEditor({
	isSuperAdmin,
	held,
	roles,
	selected,
	isLoading,
	isSaving,
	loadError,
	saveError,
	onToggle,
	onSave,
	onCancel,
}: AdminRolesEditorProps) {
	const { t } = useTranslation();
	const [isConfirming, setIsConfirming] = useState(false);
	const change = roleChange(held, selected);
	const choices = isLoading || loadError ? null : roles;
	const save = (): void => {
		if (change === "removes-all") {
			setIsConfirming(true);
			return;
		}
		onSave();
	};
	return (
		<div className="flex flex-col gap-stack">
			{isSuperAdmin ? (
				<p className="text-body-md text-muted-foreground">
					{t("admin.admins.roles.superAdminNote")}
				</p>
			) : null}
			{isLoading ? (
				<p role="status" className="text-body-md text-muted-foreground">
					{t("admin.admins.roles.loading")}
				</p>
			) : null}
			{loadError ? <ActionError message={loadError} /> : null}
			{choices?.length === 0 ? (
				<p className="text-body-md">
					{t("admin.admins.roles.none")}{" "}
					<Link to="/admin/roles" className="underline underline-offset-2">
						{t("admin.admins.roles.manage")}
					</Link>
				</p>
			) : null}
			{choices && choices.length > 0 ? (
				<fieldset className="@container/roles min-w-0" disabled={isSaving}>
					<legend className="sr-only">{t("admin.admins.columns.roles")}</legend>
					<ul className="grid grid-cols-1 gap-2 @2xl/roles:grid-cols-2">
						{choices.map((role) => (
							<li key={role.id} className="flex min-w-0">
								<ToggleTile
									selected={selected.includes(role.id)}
									onClick={() => onToggle(role.id)}
									title={<bdi className="wrap-break-word">{role.name}</bdi>}
									description={
										role.description ? <bdi>{role.description}</bdi> : null
									}
								/>
							</li>
						))}
					</ul>
				</fieldset>
			) : null}
			{saveError ? <ActionError message={saveError} /> : null}
			<div className="flex flex-wrap justify-end gap-2">
				<Button variant="secondary" disabled={isSaving} onClick={onCancel}>
					{t("common.cancel")}
				</Button>
				<Button
					data-action="save-roles"
					// The editor closes on success, so no ✓.
					loading={isSaving}
					disabled={!choices || change === "unchanged"}
					onClick={save}
				>
					{t("admin.admins.roles.save")}
				</Button>
			</div>
			<ConfirmationDialog
				open={isConfirming}
				setOpen={setIsConfirming}
				title={t("admin.admins.roles.removeAllTitle")}
				description={t("admin.admins.roles.removeAllBody")}
				confirmLabel={t("admin.admins.roles.removeAllConfirm")}
				destructive
				onAction={onSave}
			/>
		</div>
	);
}
