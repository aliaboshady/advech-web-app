import { isPermissionDenied } from "@/features/access/is-permission-denied";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { ErrorResponse } from "@/types";

/**
 * What a page says about a failed load. Nothing for a refused Permission: the
 * admin area replaces the whole page with its no-access state.
 */
export function describeRequestError(
	error: Error | ErrorResponse | undefined,
	language: string,
	fallback: string,
): string | null {
	if (error === undefined) {
		return null;
	}
	if (!isErrorResponse(error)) {
		return fallback;
	}
	if (isPermissionDenied(error)) {
		return null;
	}
	return resolveErrorMessage(error, language);
}
