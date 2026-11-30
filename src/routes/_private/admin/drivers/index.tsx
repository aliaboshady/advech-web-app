import { createFileRoute } from "@tanstack/react-router";
import { DriverQueuePage } from "@/features/admin/drivers/pages/DriverQueuePage";

export const Route = createFileRoute("/_private/admin/drivers/")({
	component: DriverQueueRoute,
});

function DriverQueueRoute() {
	return <DriverQueuePage />;
}
