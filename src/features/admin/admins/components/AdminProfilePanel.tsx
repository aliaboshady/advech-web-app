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
				<Fact
					label={t("admin.admins.columns.state")}
					value={<StatusBadge kind="admin" status={admin.state} />}
				/>
				<Fact
					label={t("admin.admins.detail.createdAt")}
					value={<bdi dir="ltr">{formatDate(admin.createdAt) || DASH}</bdi>}
				/>
				<Fact
					label={t("admin.admins.columns.roles")}
					value={<AdminRoleChips admin={admin} />}
				/>
			</FactGrid>
		</FormPanel>
	);
}
