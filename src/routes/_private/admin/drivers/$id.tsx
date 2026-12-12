import { createFileRoute } from "@tanstack/react-router";
import { DriverDetailPage } from "@/features/admin/drivers/pages/DriverDetailPage";

export const Route = createFileRoute("/_private/admin/drivers/$id")({
	component: DriverDetailRoute,
});

function DriverDetailRoute() {
	const { id } = Route.useParams();
	// Keyed so a drafted Review never carries over to another Driver.
	return <DriverDetailPage key={id} driverId={id} />;
}
