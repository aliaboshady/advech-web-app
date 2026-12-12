import { createFileRoute } from "@tanstack/react-router";
import { RejectionReasonCatalogPage } from "@/features/admin/rejection-reasons/pages/RejectionReasonCatalogPage";

export const Route = createFileRoute("/_private/admin/rejection-reasons")({
	component: RejectionReasonsRoute,
});

function RejectionReasonsRoute() {
	return <RejectionReasonCatalogPage />;
}
