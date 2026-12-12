import { createFileRoute, Outlet } from "@tanstack/react-router";
import { adminMayOpenPath } from "@/features/access/admin-sidebar";
import { AdminNoAccess } from "@/features/admin/components/AdminNoAccess";

export const Route = createFileRoute("/_private/admin/admins")({
	component: AdminsLayout,
});

/** Directory pages need `admins:read`; without it, the usual no-access screen. */
function AdminsLayout() {
	const { me } = Route.useRouteContext();
	if (!adminMayOpenPath(me?.access ?? null, "/admin/admins")) {
		return <AdminNoAccess reason="permission-denied" />;
	}
	return <Outlet />;
}
