import { useEffect, useRef, useState } from "react";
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
import { HoldToConfirmButton } from "@/components/ui/hold-to-confirm-button";
import { DropdownActionDialogProps } from "../Table/DropdownActions";
import { startConfirmAction } from "./confirm-action";

type Props = Omit<DropdownActionDialogProps<any>, "onAction"> & {
	onAction?: (item: any) => unknown;
	/** Defaults to "Are you sure?". */
	title?: string;
	description?: string;
	/** Defaults to "Submit". */
	confirmLabel?: string;
	/**
	 * For irreversible actions: the confirm button is styled destructive and
	 * must be held to confirm ("Hold to …", DESIGN.md Hold to confirm).
	 */
	destructive?: boolean;
};

/**
 * When `onAction` sends a request (returns a promise), the confirm button
 * shows its pending state while it runs. Resolve to `false` (or throw) when
 * the request failed: the button returns to its label (with `closeOnAction`,
 * the dialog closes at once). Otherwise it shows its ✓ and, with
 * `closeOnAction`, the dialog closes after it. An `onAction` that sends no
 * request (returns nothing, e.g. leaving without saving) acts at once: no
 * pending, no ✓.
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
	const closeTimer = useRef<number | undefined>(undefined);
	useEffect(() => () => window.clearTimeout(closeTimer.current), []);

	const confirm = () => {
		setSucceeded(false);
		const outcome = startConfirmAction(() => onAction?.(item));
		if (outcome.kind === "immediate") {
			if (closeOnAction) setOpen(false);
			return;
		}
		setIsLoading(true);
		return outcome.done.then((ok) => {
			setSucceeded(ok);
			setIsLoading(false);
			if (!closeOnAction) return;
			if (ok) {
				// Let the confirm button's ✓ show before the dialog goes.
				closeTimer.current = window.setTimeout(
					() => setOpen(false),
					successHoldMs(),
				);
			} else {
				setOpen(false);
			}
		});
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

					{destructive ? (
						<HoldToConfirmButton
							variant="destructive"
							label={confirmLabel ?? t("common.submit")}
							loading={isLoading}
							success={succeeded}
							onConfirm={confirm}
							className="w-1/2"
						/>
					) : (
						<Button
							loading={isLoading}
							success={succeeded}
							onClick={confirm}
							className="w-1/2"
						>
							{confirmLabel ?? t("common.submit")}
						</Button>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

export default ConfirmationDialog;
