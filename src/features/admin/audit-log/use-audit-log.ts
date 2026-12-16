import { useEffect, useReducer, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { useListSearch } from "@/hooks/useListSearch";
import useRequest from "@/hooks/useRequest";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse } from "@/types";
import { exportAuditEvents } from "./api/export-audit-events";
import { listAuditEvents } from "./api/list-audit-events";
import {
	AUDIT_LOG_PATH,
	type AuditLogSearch,
	buildAuditQuery,
	formatLocalDay,
	parseAuditLogSearch,
} from "./audit-log-search";
import {
	AUDIT_LOG_INITIAL,
	type AuditLogError,
	auditLogReducer,
	hasMoreEvents,
} from "./audit-log-state";
import type { AuditEvent } from "./types";

function saveFile(blob: Blob, fileName: string): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = fileName;
	document.body.append(link);
	link.click();
	link.remove();
	URL.revokeObjectURL(url);
}

/**
 * The Audit log's filters (in the URL), its timeline as loaded so far, and the
 * CSV export of the same filters.
 */
export function useAuditLog() {
	const { i18n } = useTranslation();
	const url = useListSearch(AUDIT_LOG_PATH, parseAuditLogSearch);
	const [state, dispatch] = useReducer(auditLogReducer, AUDIT_LOG_INITIAL);
	const generation = useRef(0);
	const { request: requestPage } = useRequest<
		Parameters<typeof listAuditEvents>[0],
		BackendResponse<AuditEvent[]>
	>(listAuditEvents, { showErrorToast: false });
	const exporter = useRequest<
		Parameters<typeof exportAuditEvents>[0],
		BackendResponse<Blob>
	>(exportAuditEvents);

	const fetchPage = (
		forGeneration: number,
		query: Parameters<typeof listAuditEvents>[0]["query"],
		page: number,
	) => {
		requestPage({ query, page }).then(
			(response) =>
				dispatch({
					type: "loaded",
					generation: forGeneration,
					page,
					events: response.data ?? [],
					meta: response.meta ?? null,
				}),
			(error: AuditLogError) => {
				dispatch({ type: "failed", generation: forGeneration, error });
				// The first page shows its own error; a later one keeps the list.
				if (page > 1 && forGeneration === generation.current) {
					toast.error(
						isErrorResponse(error)
							? resolveErrorMessage(error, i18n.language)
							: error.message,
					);
				}
			},
		);
	};

	const reload = () => {
		generation.current += 1;
		const query = buildAuditQuery(url.search, new Date());
		dispatch({ type: "start", generation: generation.current, query });
		fetchPage(generation.current, query, 1);
	};

	const searchKey = JSON.stringify(url.search);
	useEffect(reload, [searchKey]);

	const loadMore = () => {
		if (state.query === null || state.status !== "ready") {
			return;
		}
		dispatch({ type: "loadMore", generation: state.generation });
		fetchPage(state.generation, state.query, state.page + 1);
	};

	const exportCsv = () => {
		if (state.query === null) {
			return;
		}
		exporter
			.request(state.query)
			.then((response) => {
				if (response.data) {
					saveFile(
						response.data,
						`audit-log-${formatLocalDay(new Date())}.csv`,
					);
				}
			})
			// useRequest has already shown the error; nothing is saved.
			.catch(() => undefined);
	};

	// Parsing drops `start` and `end` unless the range is custom.
	const setFilters = (patch: Partial<AuditLogSearch>) => url.write(patch);

	return {
		search: url.search,
		state,
		hasMore: hasMoreEvents(state),
		reload,
		loadMore,
		exportCsv,
		isExporting: exporter.isLoading,
		isExported: exporter.isSuccess,
		setFilters,
	};
}

export type AuditLog = ReturnType<typeof useAuditLog>;
