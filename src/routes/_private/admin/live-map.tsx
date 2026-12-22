import { createFileRoute } from "@tanstack/react-router";
import { LiveMapPage } from "@/features/admin/live-map/pages/LiveMapPage";

export const Route = createFileRoute("/_private/admin/live-map")({
	component: LiveMapRoute,
});

function LiveMapRoute() {
	return <LiveMapPage />;
}
