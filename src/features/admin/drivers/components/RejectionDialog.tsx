import { useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { ToggleChip } from "@/components/inputs/ToggleChip";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import useRequest from "@/hooks/useRequest";
import { BackendResponse } from "@/types";
import { ActionError } from "../../components/ActionError";
import { listRejectionReasons } from "../api/list-rejection-reasons";
import { RejectionReason } from "../driver-detail";
import { rejectionReasonLabel } from "../rejection-reason-label";
import {
	DraftedRejection,
	REJECTION_NOTE_MAX_LENGTH,
	rejectionIssue,
} from "../review-draft";

type RejectionDialogProps = {
	readonly documentKey: string;
	readonly documentName: string;
	/** The rejection to edit: the drafted one, or the one already submitted. */
	readonly initial: Pick<DraftedRejection, "reasons" | "note"> | null;
	readonly onClose: () => void;
	readonly onSave: (rejection: DraftedRejection) => void;
};

/**
 * Picks the Rejection reasons for one Document, and an optional note.
 * Saving only adds them to the draft; nothing is sent.
 */
export function RejectionDialog({
	documentKey,
	documentName,
	initial,
	onClose,
	onSave,
}: RejectionDialogProps) {
	const { t, i18n } = useTranslation();
	const noteId = useId();
	const noteCountId = useId();
	const reasonsId = useId();
	const [reasons, setReasons] = useState<readonly RejectionReason[] | null>(
		null,
	);
	const [selected, setSelected] = useState<ReadonlySet<string>>(
		() => new Set(initial?.reasons.map((reason) => reason.key)),
	);
	const [note, setNote] = useState(initial?.note ?? "");
	const { request, error } = useRequest<
		string,
		BackendResponse<RejectionReason[]>
	>(listRejectionReasons, { showErrorToast: false });
	const load = (): void => {
		request(documentKey)
			.then((result) => {
				setReasons(result.data ?? []);
			})
			// The hook keeps the error, and the dialog offers to try again.
			.catch(() => undefined);
	};
	useEffect(load, [documentKey]);

	// A reason retired since it was picked is no longer listed, so it drops out.
	const chosen = (reasons ?? []).filter((reason) => selected.has(reason.key));
	const issue = rejectionIssue(chosen, note);
	const toggle = (key: string): void => {
		setSelected((current) => {
			const next = new Set(current);
			if (!next.delete(key)) {
				next.add(key);
			}
			return next;
		});
	};

	return (
		<Dialog
			open
			onOpenChange={(isOpen) => {
				if (!isOpen) {
					onClose();
				}
			}}
		>
			<DialogContent className="max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] gap-6 overflow-y-auto sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="wrap-break-word">
						{t("admin.drivers.detail.rejectDocumentTitle", {
							name: documentName,
						})}
					</DialogTitle>
					<DialogDescription>
						{t("admin.drivers.detail.rejectDocumentDescription")}
					</DialogDescription>
				</DialogHeader>
				<form
					className="flex flex-col gap-stack"
					onSubmit={(event) => {
						event.preventDefault();
						if (issue === null) {
							onSave({ decision: "REJECTED", reasons: chosen, note });
						}
					}}
				>
					<div
						role="group"
						aria-labelledby={reasonsId}
						className="flex flex-col gap-2"
					>
						<span
							id={reasonsId}
							className="text-label-caps text-muted-foreground"
						>
							{t("admin.drivers.detail.reasons")}
						</span>
						{reasons === null && !error ? (
							<p className="text-body-md text-muted-foreground">
								{t("admin.drivers.detail.reasonsLoading")}
							</p>
						) : null}
						{reasons === null && error ? (
							<>
								<ActionError
									message={t("admin.drivers.detail.reasonsLoadError")}
								/>
								<Button
									type="button"
									variant="secondary"
									className="w-fit"
									onClick={load}
								>
									{t("admin.drivers.detail.reload")}
								</Button>
							</>
						) : null}
						{reasons?.length === 0 ? (
							<p className="text-body-md text-muted-foreground">
								{t("admin.drivers.detail.reasonsEmpty")}
							</p>
						) : null}
						{reasons && reasons.length > 0 ? (
							<div className="flex flex-wrap gap-2">
								{reasons.map((reason) => (
									<ToggleChip
										key={reason.key}
										selected={selected.has(reason.key)}
										onClick={() => {
											toggle(reason.key);
										}}
									>
										{rejectionReasonLabel(reason, i18n.language)}
									</ToggleChip>
								))}
							</div>
						) : null}
						{reasons && reasons.length > 0 && issue === "noReason" ? (
							<p className="text-body-md text-muted-foreground">
								{t("admin.drivers.detail.reasonRequired")}
							</p>
						) : null}
					</div>
					<div className="flex flex-col gap-2">
						<Label
							htmlFor={noteId}
							className="text-label-caps text-muted-foreground"
						>
							{t("admin.drivers.detail.note")}
						</Label>
						<Textarea
							id={noteId}
							value={note}
							aria-invalid={issue === "noteTooLong" || undefined}
							aria-describedby={noteCountId}
							className="h-28"
							onChange={(event) => {
								setNote(event.target.value);
							}}
						/>
						<p
							id={noteCountId}
							className={
								issue === "noteTooLong"
									? "text-body-md text-destructive"
									: "text-body-md text-muted-foreground"
							}
						>
							{t("admin.drivers.detail.noteCount", {
								count: note.trim().length,
								max: REJECTION_NOTE_MAX_LENGTH,
							})}
						</p>
					</div>
					<DialogFooter className="flex flex-row justify-center gap-2">
						<Button
							type="button"
							variant="secondary"
							className="flex-1"
							onClick={onClose}
						>
							{t("common.cancel")}
						</Button>
						<Button type="submit" className="flex-1" disabled={issue !== null}>
							{t("admin.drivers.detail.saveRejection")}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
