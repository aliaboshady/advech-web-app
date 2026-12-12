import { useBlocker } from "@tanstack/react-router";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import { getAccessToken } from "@/lib/tokenUtils";

type Props = {
	/** Asked on every attempt to leave, including closing the tab. */
	shouldBlock: () => boolean;
	title: string;
	description: string;
	confirmLabel: string;
};

/** Asks for confirmation before leaving the page with unsaved changes. */
export function LeaveUnsavedGuard({
	shouldBlock,
	title,
	description,
	confirmLabel,
}: Props) {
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
			title={title}
			description={description}
			confirmLabel={confirmLabel}
			destructive
		/>
	);
}
