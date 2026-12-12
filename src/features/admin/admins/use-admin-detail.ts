import { useEffect, useState } from "react";
import useRequest from "@/hooks/useRequest";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse } from "@/types";
import { AdminDetail } from "./admin-summary";
import { getAdmin } from "./api/get-admin";

/** The open Admin. A Role change replaces it with what the backend returned. */
export function useAdminDetail(userId: string) {
	const [admin, setAdmin] = useState<AdminDetail | null>(null);
	const { request, isLoading, error } = useRequest<
		string,
		BackendResponse<AdminDetail>
	>(getAdmin, { showErrorToast: false });
	/** Fetches the Admin again. If they are gone, the page shows not found. */
	const reload = async (): Promise<AdminDetail | null> => {
		try {
			const result = await request(userId);
			setAdmin(result.data ?? null);
			return result.data ?? null;
		} catch (error) {
			if (isErrorResponse(error) && error.code === "ADMIN_NOT_FOUND") {
				setAdmin(null);
			}
			throw error;
		}
	};
	// The route keys the page by User id, so one mount is one Admin.
	useEffect(() => {
		reload().catch(() => undefined);
	}, [userId]);
	return { admin, setAdmin, reload, isLoading, error };
}
