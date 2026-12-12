import { useEffect } from "react";
import { listPermissions } from "@/features/roles/api/list-permissions";
import type { Permission } from "@/features/roles/types";
import useRequest from "@/hooks/useRequest";
import { BackendResponse } from "@/types";

/**
 * What each Permission key means. The catalog needs `roles:manage`, so without
 * it nothing is requested. If it fails, the keys still stand on their own.
 */
export function usePermissionDescriptions(
	isAllowed: boolean,
): ReadonlyMap<string, string> {
	const { request, data } = useRequest<void, BackendResponse<Permission[]>>(
		listPermissions,
		{ showErrorToast: false },
	);
	useEffect(() => {
		if (isAllowed) {
			request().catch(() => undefined);
		}
	}, [isAllowed]);
	return new Map(
		(isAllowed ? (data?.data ?? []) : []).map((permission) => [
			permission.key,
			permission.description,
		]),
	);
}
