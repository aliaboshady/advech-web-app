import { useTranslation } from "react-i18next";
import { FormPanel } from "@/features/campaigns/components/Forms/FormPanel";
import { AdminDetail } from "../admin-summary";

type AdminPermissionsPanelProps = {
	readonly admin: AdminDetail;
	/** By key. Empty when the viewer may not read the catalog. */
	readonly descriptions: ReadonlyMap<string, string>;
};

/** The Effective permissions: what this Admin can do right now. */
export function AdminPermissionsPanel({
	admin,
	descriptions,
}: AdminPermissionsPanelProps) {
	const { t } = useTranslation();
	const hasNoAccess =
		!admin.isSuperAdmin &&
		admin.roles.length === 0 &&
		admin.permissions.length === 0;
	return (
		<FormPanel
			title={t("admin.admins.detail.permissions")}
			description={t("admin.admins.detail.permissionsDescription")}
		>
			{admin.isSuperAdmin ? (
				<p className="text-body-md">
					{t("admin.admins.detail.everyPermission")}
				</p>
			) : null}
			{hasNoAccess ? (
				<p className="text-body-md">{t("admin.admins.detail.noAccess")}</p>
			) : null}
			{!hasNoAccess && admin.permissions.length === 0 ? (
				<p className="text-body-md text-muted-foreground">
					{t("admin.admins.detail.noPermissions")}
				</p>
			) : null}
			{admin.permissions.length > 0 ? (
				<ul className="flex flex-col divide-y divide-border">
					{admin.permissions.map((key) => (
						<li key={key} className="flex min-w-0 flex-col gap-1 py-3">
							<span className="break-all text-body-md font-medium">
								<bdi dir="ltr">{key}</bdi>
							</span>
							{descriptions.get(key) ? (
								<span className="text-body-md text-muted-foreground">
									{descriptions.get(key)}
								</span>
							) : null}
						</li>
					))}
				</ul>
			) : null}
		</FormPanel>
	);
}
