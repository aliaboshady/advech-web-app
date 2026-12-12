import { ShieldCheckIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { AdminSummary } from "../admin-summary";

/**
 * An Admin's Roles, led by the Super-admin marker. A Super-admin with no Roles
 * still holds every Permission, so only an ordinary Admin reads as having none.
 */
export function AdminRoleChips({
	admin,
}: {
	readonly admin: Pick<AdminSummary, "isSuperAdmin" | "roles">;
}) {
	const { t } = useTranslation();
	if (!admin.isSuperAdmin && admin.roles.length === 0) {
		return (
			<span className="text-muted-foreground">{t("admin.admins.noRoles")}</span>
		);
	}
	return (
		<span className="inline-flex flex-wrap items-center gap-1.5">
			{admin.isSuperAdmin ? (
				<Badge variant="outline">
					<ShieldCheckIcon aria-hidden="true" />
					{t("admin.admins.superAdmin")}
				</Badge>
			) : null}
			{admin.roles.map((role) => (
				<Badge key={role.id} variant="secondary">
					<bdi>{role.name}</bdi>
				</Badge>
			))}
		</span>
	);
}
