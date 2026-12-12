import { createFileRoute } from "@tanstack/react-router";
import { parseAdminDirectorySearch } from "@/features/admin/admins/list-search";
import { AdminDirectoryPage } from "@/features/admin/admins/pages/AdminDirectoryPage";

export const Route = createFileRoute("/_private/admin/admins/")({
	validateSearch: parseAdminDirectorySearch,
	component: AdminDirectoryRoute,
});

function AdminDirectoryRoute() {
	return <AdminDirectoryPage />;
}
