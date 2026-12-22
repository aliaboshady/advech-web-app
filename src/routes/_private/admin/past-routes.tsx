import { createFileRoute } from "@tanstack/react-router";
import { PastRoutesPage } from "@/features/admin/past-routes/pages/PastRoutesPage";

export const Route = createFileRoute("/_private/admin/past-routes")({
	component: PastRoutesRoute,
});

function PastRoutesRoute() {
	return <PastRoutesPage />;
}
