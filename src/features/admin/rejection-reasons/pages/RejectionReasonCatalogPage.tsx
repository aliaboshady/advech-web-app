import { useRouteContext } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import { PageLayout } from "@/components/PageLayout";
import { TableCard } from "@/components/TableCard";
import { Button } from "@/components/ui/button";
import { adminMayOpenPath } from "@/features/access/admin-sidebar";
import { AdminNoAccess } from "@/features/admin/components/AdminNoAccess";
import useRequest from "@/hooks/useRequest";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse } from "@/types";
import { listCatalogRejectionReasons } from "../api/list-rejection-reasons";
import { updateRejectionReason } from "../api/update-rejection-reason";
import { buildRetireRejectionReasonBody } from "../build-rejection-reason-request";
import {
	RejectionReasonEditor,
	RejectionReasonForm,
} from "../components/RejectionReasonForm";
import { RejectionReasonTable } from "../components/RejectionReasonTable";
import { CatalogRejectionReason } from "../types";

const CATALOG_PATH = "/admin/rejection-reasons";

function readListError(
	reasons: readonly CatalogRejectionReason[],
	error: Error | { code: string; message: string } | undefined,
	language: string,
): string | null {
	if (reasons.length > 0 || error === undefined) {
		return null;
	}
	if (isErrorResponse(error)) {
		return resolveErrorMessage(error, language);
	}
	if (error instanceof Error) {
		return error.message;
	}
	return null;
}

/**
 * List, create, edit, retire and restore Rejection reasons.
 * Hidden from an Admin who may not manage the catalog.
 */
export function RejectionReasonCatalogPage() {
	const { me } = useRouteContext({ from: "__root__" });
	if (!adminMayOpenPath(me?.access ?? null, CATALOG_PATH)) {
		return <AdminNoAccess reason="permission-denied" />;
	}
	return <RejectionReasonCatalogScreen />;
}

function RejectionReasonCatalogScreen() {
	const { t, i18n } = useTranslation();
	const [editor, setEditor] = useState<RejectionReasonEditor | null>(null);
	const {
		request: loadReasons,
		data,
		isLoading,
		error,
	} = useRequest<void, BackendResponse<CatalogRejectionReason[]>>(
		() => listCatalogRejectionReasons(),
		{ fetchOnMount: true, showErrorToast: false },
	);
	const { request: requestUpdate, isLoading: isUpdating } = useRequest<
		Parameters<typeof updateRejectionReason>[0],
		BackendResponse<CatalogRejectionReason>
	>(updateRejectionReason);
	// The reason whose retire/restore is sending, and the last one that went through.
	const [changingKey, setChangingKey] = useState<string | null>(null);
	const [changedKey, setChangedKey] = useState<string | null>(null);
	const reasons = data?.data ?? [];
	const listError = readListError(reasons, error, i18n.language);
	// An empty list carries the first action itself, so the header drops its copy.
	const hasNoReasons = !isLoading && !listError && reasons.length === 0;
	async function reloadReasons(): Promise<void> {
		await loadReasons().catch(() => undefined);
	}
	async function changeActive(
		reason: CatalogRejectionReason,
		active: boolean,
	): Promise<void> {
		setChangedKey(null);
		setChangingKey(reason.key);
		try {
			await requestUpdate({
				key: reason.key,
				body: buildRetireRejectionReasonBody(active),
			});
			await reloadReasons();
			setChangedKey(reason.key);
		} catch {
			await reloadReasons();
		} finally {
			setChangingKey(null);
		}
	}
	const addButton = (
		<Button
			magnetic
			type="button"
			onClick={() => setEditor({ mode: "create" })}
		>
			{t("admin.rejectionReasons.add")}
		</Button>
	);
	return (
		<PageLayout
			title={t("admin.rejectionReasons.title")}
			description={t("admin.rejectionReasons.description")}
			actions={hasNoReasons ? undefined : addButton}
			className="gap-section"
		>
			<TableCard>
				{listError ? (
					<LoadErrorState description={listError} />
				) : (
					<RejectionReasonTable
						reasons={reasons}
						isLoading={isLoading}
						isUpdating={isUpdating}
						changingKey={changingKey}
						changedKey={changedKey}
						emptyAction={addButton}
						onEdit={(reason) => setEditor({ mode: "edit", reason })}
						onSetActive={(reason, active) => {
							void changeActive(reason, active);
						}}
					/>
				)}
			</TableCard>
			<RejectionReasonForm
				editor={editor}
				onClose={() => setEditor(null)}
				onSaved={async () => {
					setEditor(null);
					await reloadReasons();
				}}
			/>
		</PageLayout>
	);
}
