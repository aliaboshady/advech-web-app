import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { listRoles } from "@/features/roles/api/list-roles";
import type { Role } from "@/features/roles/types";
import useRequest from "@/hooks/useRequest";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse } from "@/types";
import { AdminDetail } from "./admin-summary";
import {
	ReplaceAdminRolesInput,
	replaceAdminRoles,
} from "./api/replace-admin-roles";
import { describeRequestError } from "./describe-request-error";
import { selectableIds, toggleRole } from "./role-selection";

type RoleAssignmentOptions = {
	readonly userId: string;
	readonly reload: () => Promise<AdminDetail | null>;
	readonly onSaved: (admin: AdminDetail) => void;
};

/** The open Role editor: its choices, the ticks and the save. */
export function useRoleAssignment({
	userId,
	reload,
	onSaved,
}: RoleAssignmentOptions) {
	const { t, i18n } = useTranslation();
	const [isOpen, setIsOpen] = useState(false);
	const [roles, setRoles] = useState<Role[] | null>(null);
	const [selected, setSelected] = useState<string[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [hasLoadFailed, setHasLoadFailed] = useState(false);
	const rolesRequest = useRequest<void, BackendResponse<Role[]>>(listRoles, {
		showErrorToast: false,
	});
	const saveRequest = useRequest<
		ReplaceAdminRolesInput,
		BackendResponse<AdminDetail>
	>(replaceAdminRoles, { showErrorToast: false });

	// Cancelling or reopening abandons the load in flight.
	const currentLoad = useRef(0);

	/**
	 * Fetches the Roles and the Admin afresh. The ticks start from what
	 * `ticksFor` picks, less any Role that no longer exists.
	 */
	const load = async (
		ticksFor: (admin: AdminDetail) => readonly string[],
	): Promise<void> => {
		currentLoad.current += 1;
		const call = currentLoad.current;
		setIsLoading(true);
		setHasLoadFailed(false);
		try {
			const [rolesResult, admin] = await Promise.all([
				rolesRequest.request(),
				reload(),
			]);
			if (call !== currentLoad.current) {
				return;
			}
			const catalog = rolesResult.data ?? [];
			setRoles(catalog);
			setSelected(admin ? selectableIds(ticksFor(admin), catalog) : []);
		} catch {
			if (call === currentLoad.current) {
				setHasLoadFailed(true);
			}
		} finally {
			if (call === currentLoad.current) {
				setIsLoading(false);
			}
		}
	};

	const open = (): void => {
		setIsOpen(true);
		setRoles(null);
		saveRequest.reset();
		void load((admin) => admin.roles.map((role) => role.id));
	};

	const save = async (): Promise<void> => {
		try {
			const result = await saveRequest.request({ userId, roleIds: selected });
			if (result.data) {
				onSaved(result.data);
			}
			setIsOpen(false);
			toast.success(t("admin.admins.roles.saved"));
		} catch (error) {
			if (!isErrorResponse(error)) {
				return;
			}
			if (error.code === "ROLE_NOT_FOUND") {
				await load(() => selected);
			}
			if (error.code === "ADMIN_NOT_FOUND") {
				await reload().catch(() => undefined);
			}
		}
	};

	const saveError =
		isErrorResponse(saveRequest.error) &&
		saveRequest.error.code === "ROLE_NOT_FOUND"
			? t("admin.admins.roles.roleGone")
			: describeRequestError(
					saveRequest.error,
					i18n.language,
					t("admin.admins.roles.saveError"),
				);

	return {
		isOpen,
		roles,
		selected,
		isLoading,
		isSaving: saveRequest.isLoading,
		loadError: hasLoadFailed ? t("admin.admins.roles.loadError") : null,
		saveError,
		open,
		close: () => {
			currentLoad.current += 1;
			setIsOpen(false);
		},
		toggle: (id: string) => setSelected((current) => toggleRole(current, id)),
		save,
	};
}
