import { createFileRoute } from "@tanstack/react-router";
import { parseAuditLogSearch } from "@/features/admin/audit-log/audit-log-search";
import { AuditLogPage } from "@/features/admin/audit-log/pages/AuditLogPage";

export const Route = createFileRoute("/_private/admin/audit-log")({
	validateSearch: parseAuditLogSearch,
	component: AuditLogRoute,
});

function AuditLogRoute() {
	return <AuditLogPage />;
}
