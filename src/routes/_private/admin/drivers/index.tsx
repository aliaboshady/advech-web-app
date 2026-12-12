import { createFileRoute } from "@tanstack/react-router";
import { parseDriverQueueSearch } from "@/features/admin/drivers/list-search";
import { DriverQueuePage } from "@/features/admin/drivers/pages/DriverQueuePage";

export const Route = createFileRoute("/_private/admin/drivers/")({
	validateSearch: parseDriverQueueSearch,
	component: DriverQueueRoute,
});

function DriverQueueRoute() {
	return <DriverQueuePage />;
}
