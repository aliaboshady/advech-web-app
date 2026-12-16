import { useTranslation } from "react-i18next";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import useRequest from "@/hooks/useRequest";
import { BackendResponse } from "@/types";
import { deleteRole } from "../api/delete-role";
import { Role } from "../types";

type DeleteRoleDialogProps = {
	readonly role: Role;
	readonly open: boolean;
	readonly onOpenChange: (open: boolean) => void;
	/** Deleting it would take `roles:manage` from the signed-in Admin. */
	readonly removesOwnAccess: boolean;
	readonly onDeleted: () => Promise<void>;
};

/** Asks before a Role is deleted, then removes it. */
export function DeleteRoleDialog({
	role,
	open,
	onOpenChange,
	removesOwnAccess,
	onDeleted,
}: DeleteRoleDialogProps) {
	const { t } = useTranslation();
	const { request } = useRequest<string, BackendResponse<null>>(deleteRole);
	async function confirmDelete(): Promise<boolean> {
		try {
			await request(role.id);
		} catch {
			// The request hook already toasts the error; the dialog closes either way.
			return false;
		}
		await onDeleted();
		return true;
	}
	const body = t("admin.roles.deleteBody", {
		name: role.name,
		count: role.adminCount,
	});
	return (
		<ConfirmationDialog
			open={open}
			setOpen={onOpenChange}
			item={role}
			title={t("admin.roles.deleteTitle")}
			description={
				removesOwnAccess ? `${body} ${t("admin.roles.ownAccessWarning")}` : body
			}
			confirmLabel={t("common.delete")}
			destructive
			onAction={confirmDelete}
		/>
	);
}
