import { createFileRoute, Outlet } from "@tanstack/react-router";
import { adminMayOpenPath } from "@/features/access/admin-sidebar";
import { AdminNoAccess } from "@/features/admin/components/AdminNoAccess";

export const Route = createFileRoute("/_private/admin/drivers")({
	component: DriversLayout,
});

/** Drivers pages need `drivers:read`; without it, the usual no-access screen. */
function DriversLayout() {
	const { me } = Route.useRouteContext();
	if (!adminMayOpenPath(me?.access ?? null, "/admin/drivers")) {
		return <AdminNoAccess reason="permission-denied" />;
	}
	return <Outlet />;
}
