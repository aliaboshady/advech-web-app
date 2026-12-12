import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { FormPanel } from "@/features/campaigns/components/Forms/FormPanel";
import { formatDate } from "@/lib/utils";
import { Fact, FactGrid } from "../../components/Fact";
import { AdminDetail, adminFullName } from "../admin-summary";
import { AdminRoleChips } from "./AdminRoleChips";

const DASH = "—";

/** Who this Admin is, their directory state and their Roles. */
export function AdminProfilePanel({ admin }: { readonly admin: AdminDetail }) {
	const { t } = useTranslation();
	return (
		<FormPanel title={t("admin.admins.detail.profile")}>
			<FactGrid>
				<Fact
					label={t("admin.admins.columns.name")}
					value={adminFullName(admin) ?? DASH}
				/>
				<Fact
					label={t("admin.admins.columns.email")}
					value={admin.email ?? DASH}
				/>
				<div className="flex min-w-0 flex-col items-start gap-1">
					<dt className="text-label-caps text-muted-foreground">
						{t("admin.admins.columns.state")}
					</dt>
					<dd>
						<StatusBadge kind="admin" status={admin.state} />
					</dd>
				</div>
				<Fact
					label={t("admin.admins.detail.createdAt")}
					value={formatDate(admin.createdAt) || DASH}
				/>
				<div className="flex min-w-0 flex-col gap-1">
					<dt className="text-label-caps text-muted-foreground">
						{t("admin.admins.columns.roles")}
					</dt>
					<dd className="text-body-md">
						<AdminRoleChips admin={admin} />
					</dd>
				</div>
			</FactGrid>
		</FormPanel>
	);
}
