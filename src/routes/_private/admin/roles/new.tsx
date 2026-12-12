import { createFileRoute } from "@tanstack/react-router";
import { RoleEditor } from "@/features/roles/components/RoleEditor";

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
		<RoleEditor
			key={from ?? ""}
			roles={roles}
			permissions={permissions}
			access={me?.access ?? null}
			existingRole={null}
			copyOf={roles.find((role) => role.id === from) ?? null}
		/>
	);
}
