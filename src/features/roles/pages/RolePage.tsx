import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import type { AdminAccess } from "@/features/access/admin-access";
import { RoleEditor } from "../components/RoleEditor";
import { Permission, Role } from "../types";

type RolePageProps = {
	readonly roles: readonly Role[];
	readonly permissions: readonly Permission[];
	readonly access: AdminAccess | null;
	/** The saved Role to open, or null to write a new one. */
	readonly roleId: string | null;
	/** The Role a new one starts as a copy of. */
	readonly copyFromId?: string;
};

/** The open Role beside the list. A missing Role shows its message instead. */
export function RolePage({
	roles,
	permissions,
	access,
	roleId,
	copyFromId,
}: RolePageProps) {
	const { t } = useTranslation();
	const find = (id: string | undefined) =>
		roles.find((role) => role.id === id) ?? null;
	const existingRole = find(roleId ?? undefined);
	if (roleId !== null && existingRole === null) {
		return <LoadErrorState description={t("errors.ROLE_NOT_FOUND")} />;
	}
	return (
		<RoleEditor
			key={roleId ?? `new-${copyFromId ?? ""}`}
			roles={roles}
			permissions={permissions}
			access={access}
			existingRole={existingRole}
			copyOf={find(copyFromId)}
		/>
	);
}
