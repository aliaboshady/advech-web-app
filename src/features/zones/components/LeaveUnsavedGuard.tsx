import { useBlocker } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import { getAccessToken } from "@/lib/tokenUtils";

type Props = {
	/** Asked on every attempt to leave, including closing the tab. */
	shouldBlock: () => boolean;
};

/** Asks for confirmation before leaving the page with unsaved changes. */
export function LeaveUnsavedGuard({ shouldBlock }: Props) {
	const { t } = useTranslation();
	// Signed out, nothing can be saved, and the redirect to login must go through.
	const guard = () => getAccessToken() !== null && shouldBlock();
	const blocker = useBlocker({
		shouldBlockFn: guard,
		enableBeforeUnload: guard,
		withResolver: true,
	});

	if (blocker.status !== "blocked") {
		return null;
	}

	return (
		<ConfirmationDialog
			open
			setOpen={(open) => {
				if (!open) {
					blocker.reset();
				}
			}}
			onAction={() => blocker.proceed()}
			closeOnAction={false}
			title={t("zones.edit.leave.title")}
			description={t("zones.edit.leave.description")}
			confirmLabel={t("zones.edit.leave.confirm")}
			destructive
		/>
	);
}
