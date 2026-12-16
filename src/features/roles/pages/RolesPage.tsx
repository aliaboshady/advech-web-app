import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import NoDataFound from "@/components/NoDataFound";
import { PageLayout } from "@/components/PageLayout";
import { TableCard } from "@/components/TableCard";
import { Button } from "@/components/ui/button";
import { resolveErrorMessage } from "@/lib/error-messages";
import { cn } from "@/lib/utils";
import { ErrorResponse } from "@/types";
import { RoleList, RoleSelection } from "../components/RoleList";
import { Role } from "../types";

type RolesPageProps = {
	readonly roles: readonly Role[];
	readonly rolesError: ErrorResponse | null;
	readonly selection: RoleSelection;
	/** The open Role, shown beside the list. */
	readonly children?: React.ReactNode;
};

/**
 * The Roles list beside the open Role. On a narrow screen only one of the two shows:
 * the list, or the Role with a way back.
 */
export function RolesPage({
	roles,
	rolesError,
	selection,
	children,
}: RolesPageProps) {
	const { t, i18n } = useTranslation();
	// Nothing to list and nothing being written: the empty state says so.
	const isEmpty = roles.length === 0 && selection === null;
	const newRoleButton = (
		// Once a Role is open, Save is the page's one primary action.
		<Button
			asChild
			variant={selection === null ? "default" : "outline"}
			magnetic={selection === null}
		>
			<Link to="/admin/roles/new">
				<Plus aria-hidden="true" />
				{t("admin.roles.create")}
			</Link>
		</Button>
	);
	if (rolesError) {
		return (
			<PageLayout title={t("admin.roles.title")}>
				<LoadErrorState
					description={resolveErrorMessage(rolesError, i18n.language)}
				/>
			</PageLayout>
		);
	}
	return (
		<PageLayout
			title={t("admin.roles.title")}
			description={t("admin.roles.roleCount", { count: roles.length })}
			actions={isEmpty ? undefined : newRoleButton}
		>
			{isEmpty ? (
				<TableCard>
					<NoDataFound
						title={t("admin.roles.empty")}
						description={t("admin.roles.emptyDescription")}
						action={newRoleButton}
					/>
				</TableCard>
			) : (
				<div className="grid rounded-xl border border-border bg-card lg:grid-cols-[16rem_minmax(0,1fr)]">
					<nav
						aria-label={t("admin.roles.title")}
						className={cn(
							"lg:border-e lg:border-border",
							selection !== null && "hidden lg:block",
						)}
					>
						<RoleList roles={roles} selection={selection} />
					</nav>
					<div
						className={cn("min-w-0", selection === null && "hidden lg:block")}
					>
						{selection === null ? null : (
							<Button asChild variant="ghost" className="m-2 lg:hidden">
								<Link to="/admin/roles">
									<ArrowLeftIcon
										aria-hidden="true"
										className="rtl:rotate-180"
									/>
									{t("admin.roles.back")}
								</Link>
							</Button>
						)}
						{children}
					</div>
				</div>
			)}
		</PageLayout>
	);
}
