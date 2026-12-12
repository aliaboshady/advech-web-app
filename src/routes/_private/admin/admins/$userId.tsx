import { createFileRoute } from "@tanstack/react-router";
import { AdminDetailPage } from "@/features/admin/admins/pages/AdminDetailPage";

export const Route = createFileRoute("/_private/admin/admins/$userId")({
	component: AdminDetailRoute,
});

function AdminDetailRoute() {
	const { userId } = Route.useParams();
	// Keyed so an open Role editor never carries over to another Admin.
	return <AdminDetailPage key={userId} userId={userId} />;
}
