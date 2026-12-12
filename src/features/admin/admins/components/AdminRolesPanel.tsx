import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { FormPanel } from "@/features/campaigns/components/Forms/FormPanel";
import { AdminDetail } from "../admin-summary";
import type { RolesEditorOffer } from "../roles-editor-offer";
import { useRoleAssignment } from "../use-role-assignment";
import { AdminRolesEditor } from "./AdminRolesEditor";

type AdminRolesPanelProps = {
	readonly admin: AdminDetail;
	readonly offer: Exclude<RolesEditorOffer, "none">;
	readonly reload: () => Promise<AdminDetail | null>;
	readonly onSaved: (admin: AdminDetail) => void;
};

/** Changing another Admin's Roles. The editor opens on request. */
export function AdminRolesPanel({
	admin,
	offer,
	reload,
	onSaved,
}: AdminRolesPanelProps) {
	const { t } = useTranslation();
	const assignment = useRoleAssignment({
		userId: admin.id,
		reload,
		onSaved,
	});
	return (
		<FormPanel title={t("admin.admins.roles.title")}>
			{offer === "own-page" ? (
				<p className="text-body-md text-muted-foreground">
					{t("admin.admins.roles.ownPage")}
				</p>
			) : null}
			{offer === "editor" && !assignment.isOpen ? (
				<Button
					variant="secondary"
					className="self-start"
					onClick={assignment.open}
				>
					{t("admin.admins.roles.edit")}
				</Button>
			) : null}
			{offer === "editor" && assignment.isOpen ? (
				<AdminRolesEditor
					isSuperAdmin={admin.isSuperAdmin}
					held={admin.roles}
					roles={assignment.roles}
					selected={assignment.selected}
					isLoading={assignment.isLoading}
					isSaving={assignment.isSaving}
					loadError={assignment.loadError}
					saveError={assignment.saveError}
					onToggle={assignment.toggle}
					onSave={assignment.save}
					onCancel={assignment.close}
				/>
			) : null}
		</FormPanel>
	);
}
