import { Link, useRouteContext } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { skeletonHandoff } from "@/components/ui/skeleton";
import { mayAdmin } from "@/features/access/may-admin";
import { lastListSearch } from "@/lib/last-list-search";
import { cn, isErrorResponse } from "@/lib/utils";
import { DetailSkeleton } from "../../components/DetailSkeleton";
import { adminFullName } from "../admin-summary";
import { AdminPermissionsPanel } from "../components/AdminPermissionsPanel";
import { AdminProfilePanel } from "../components/AdminProfilePanel";
import { AdminRolesPanel } from "../components/AdminRolesPanel";
import { describeRequestError } from "../describe-request-error";
import { rolesEditorOffer } from "../roles-editor-offer";
import { useAdminDetail } from "../use-admin-detail";
import { usePermissionDescriptions } from "../use-permission-descriptions";

/** One Admin: who they are and what they can do. `userId` is their User id. */
export function AdminDetailPage({ userId }: { readonly userId: string }) {
	const { t, i18n } = useTranslation();
	const { me } = useRouteContext({ from: "__root__" });
	const detail = useAdminDetail(userId);
	const descriptions = usePermissionDescriptions(
		mayAdmin(me?.access ?? null, "roles:manage"),
	);
	const { admin } = detail;
	const offer = rolesEditorOffer(me?.access ?? null, me?.id, userId);
	const loadError = describeRequestError(
		detail.error,
		i18n.language,
		t("admin.admins.detail.loadError"),
	);
	const isNotFound =
		isErrorResponse(detail.error) && detail.error.code === "ADMIN_NOT_FOUND";
	const title =
		(admin && (adminFullName(admin) ?? admin.email)) ??
		t("admin.admins.detail.title");
	const backSearch = lastListSearch("/admin/admins");
	return (
		<PageLayout
			breadcrumbs={[
				{
					label: t("admin.admins.title"),
					link: "/admin/admins",
					search: backSearch,
				},
				{ label: title },
			]}
			title={title}
			className="gap-section"
		>
			{admin === null && detail.isLoading ? (
				<DetailSkeleton label={t("admin.admins.detail.loading")} panels={2} />
			) : null}
			{admin === null && !detail.isLoading && loadError ? (
				<LoadErrorState
					title={
						isNotFound ? t("admin.admins.detail.notFoundTitle") : undefined
					}
					description={loadError}
					action={
						<Button asChild variant="secondary">
							<Link to="/admin/admins" search={backSearch}>
								<ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
								{t("admin.admins.detail.back")}
							</Link>
						</Button>
					}
				/>
			) : null}
			{admin ? (
				<div className={cn("flex flex-col gap-section", skeletonHandoff)}>
					<AdminProfilePanel admin={admin} />
					{offer !== "none" ? (
						<AdminRolesPanel
							admin={admin}
							offer={offer}
							reload={detail.reload}
							onSaved={detail.setAdmin}
						/>
					) : null}
					<AdminPermissionsPanel admin={admin} descriptions={descriptions} />
				</div>
			) : null}
		</PageLayout>
	);
}
