import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import { RoleEditor } from "@/features/roles/components/RoleEditor";

export const Route = createFileRoute("/_private/admin/roles/$id")({
	component: EditRoleRoute,
});

function EditRoleRoute() {
	const { t } = useTranslation();
	const { me, roles, permissions } = Route.useRouteContext();
	const { id } = Route.useParams();
	const role = roles.find((candidate) => candidate.id === id);
	if (!role) {
		return <LoadErrorState description={t("errors.ROLE_NOT_FOUND")} />;
	}
	return (
		<RoleEditor
			key={role.id}
			roles={roles}
			permissions={permissions}
			access={me?.access ?? null}
			existingRole={role}
		/>
	);
}
