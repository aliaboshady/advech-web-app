import { useTranslation } from "react-i18next";
import type { Translate } from "./audit-changes";

/**
 * `t` for keys built at runtime (an action's title, a field's label). The
 * Audit trail is open-ended, so these keys cannot be checked at compile time.
 */
export function useTranslate(): Translate {
	const { t } = useTranslation();
	return (key, options) =>
		t(key as never, options as never) as unknown as string;
}
