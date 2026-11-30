import { createFileRoute } from "@tanstack/react-router";
import { DriverDetailPage } from "@/features/admin/drivers/pages/DriverDetailPage";

export const Route = createFileRoute("/_private/admin/drivers/$id")({
	component: DriverDetailRoute,
});

function DriverDetailRoute() {
	const { id } = Route.useParams();
	return <DriverDetailPage driverId={id} />;
}
