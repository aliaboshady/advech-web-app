import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { successHoldMs } from "@/components/ui/button-progress";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { DropdownActionDialogProps } from "../Table/DropdownActions";

type Props = Omit<DropdownActionDialogProps<any>, "onAction"> & {
	onAction?: (item: any) => unknown;
	/** Defaults to "Are you sure?". */
	title?: string;
	description?: string;
	/** Defaults to "Submit". */
	confirmLabel?: string;
	/** Styles the confirm button as destructive for irreversible actions. */
	destructive?: boolean;
};

/**
 * `onAction` runs while the confirm button shows its pending state. Resolve
 * to `false` (or throw) when the request failed: the button returns to its
 * label (with `closeOnAction`, the dialog closes at once). Otherwise it shows
 * its ✓ and, with `closeOnAction`, the dialog closes after it.
 */
const ConfirmationDialog = ({
	open,
	setOpen,
	item,
	onAction,
	closeOnAction = true,
	title,
	description,
	confirmLabel,
	destructive = false,
}: Props) => {
	const { t } = useTranslation();
	const [isLoading, setIsLoading] = useState(false);
	const [succeeded, setSucceeded] = useState(false);

	const confirm = async () => {
		setSucceeded(false);
		setIsLoading(true);
		let ok = true;
		try {
			ok = (await onAction?.(item)) !== false;
		} catch {
			ok = false;
		}
		setSucceeded(ok);
		setIsLoading(false);
		if (!closeOnAction) return;
		if (ok) {
			// Let the confirm button's ✓ show before the dialog goes.
			window.setTimeout(() => setOpen(false), successHoldMs());
		} else {
			setOpen(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogContent className="sm:max-w-106.25! w-[calc(100%-2rem)] rounded-lg gap-10">
				<DialogHeader>
					<DialogTitle>{title ?? t("common.areYouSure")}</DialogTitle>
					{description ? (
						<DialogDescription>{description}</DialogDescription>
					) : null}
				</DialogHeader>

				<DialogFooter className="w-full flex flex-row justify-center gap-2">
					<DialogClose asChild>
						<Button disabled={isLoading} variant="secondary" className="w-1/2">
							{t("common.cancel")}
						</Button>
					</DialogClose>

					<Button
						variant={destructive ? "destructive" : "default"}
						loading={isLoading}
						success={succeeded}
						onClick={confirm}
						className="w-1/2"
					>
						{confirmLabel ?? t("common.submit")}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

export default ConfirmationDialog;
