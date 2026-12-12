import { createFileRoute } from "@tanstack/react-router";
import { RolePage } from "@/features/roles/pages/RolePage";

export const Route = createFileRoute("/_private/admin/roles/$id")({
	component: EditRoleRoute,
});

function EditRoleRoute() {
	const { me, roles, permissions } = Route.useRouteContext();
	const { id } = Route.useParams();
	return (
		<RolePage
			roles={roles}
			permissions={permissions}
			access={me?.access ?? null}
			roleId={id}
		/>
	);
}
