import {
	createFileRoute,
	Outlet,
	redirect,
	useMatchRoute,
	useParams,
} from "@tanstack/react-router";
import { adminMayOpenPath } from "@/features/access/admin-sidebar";
import { observePermissionDenied } from "@/features/access/observe-permission-denied";
import { listPermissions } from "@/features/roles/api/list-permissions";
import { listRoles } from "@/features/roles/api/list-roles";
import { NEW_ROLE } from "@/features/roles/components/RoleList";
import { RolesPage } from "@/features/roles/pages/RolesPage";

export const Route = createFileRoute("/_private/admin/roles")({
	beforeLoad: async ({ context }) => {
		if (!adminMayOpenPath(context.me?.access ?? null, "/admin/roles")) {
			throw redirect({ to: "/admin" });
		}
		const [rolesResponse, permissionsResponse] = await Promise.all([
			listRoles(),
			listPermissions(),
		]);
		observePermissionDenied(rolesResponse.error ?? permissionsResponse.error);
		return {
			roles: rolesResponse.data ?? [],
			rolesError: rolesResponse.error ?? null,
			permissions: permissionsResponse.data ?? [],
		};
	},
	component: RolesLayout,
});

function RolesLayout() {
	const { roles, rolesError } = Route.useRouteContext();
	const { id } = useParams({ strict: false });
	const isNew = useMatchRoute()({ to: "/admin/roles/new" }) !== false;
	return (
		<RolesPage
			roles={roles}
			rolesError={rolesError}
			selection={isNew ? NEW_ROLE : (id ?? null)}
		>
			<Outlet />
		</RolesPage>
	);
}
