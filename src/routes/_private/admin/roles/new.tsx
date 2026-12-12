import { createFileRoute } from "@tanstack/react-router";
import { RolePage } from "@/features/roles/pages/RolePage";

export const Route = createFileRoute("/_private/admin/roles/new")({
	/** `from` is the Role a copy starts from. */
	validateSearch: (search: Record<string, unknown>): { from?: string } =>
		typeof search.from === "string" ? { from: search.from } : {},
	component: NewRoleRoute,
});

function NewRoleRoute() {
	const { me, roles, permissions } = Route.useRouteContext();
	const { from } = Route.useSearch();
	return (
		<RolePage
			roles={roles}
			permissions={permissions}
			access={me?.access ?? null}
			roleId={null}
			copyFromId={from}
		/>
	);
}
