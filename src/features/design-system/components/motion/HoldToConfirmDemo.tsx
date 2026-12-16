import { useState } from "react";
import ConfirmationDialog from "@/components/Dialogs/ConfirmationDialog";
import { Button } from "@/components/ui/button";
import { HoldToConfirmButton } from "@/components/ui/hold-to-confirm-button";
import { MotionSlot } from "./MotionSlot";

const FAKE_REQUEST_MS = 1200;

export function HoldToConfirmDemo() {
	const [open, setOpen] = useState(false);
	const [loading, setLoading] = useState(false);
	const [success, setSuccess] = useState(false);
	const [confirms, setConfirms] = useState(0);

	const fakeDelete = () => {
		setConfirms((count) => count + 1);
		setSuccess(false);
		setLoading(true);
		return new Promise<void>((resolve) =>
			window.setTimeout(() => {
				setSuccess(true);
				setLoading(false);
				resolve();
			}, FAKE_REQUEST_MS),
		);
	};

	return (
		<MotionSlot
			title="Hold to confirm"
			rule="The confirm button of a destructive confirmation fires only after it is held, while it fills; releasing early cancels."
		>
			<HoldToConfirmButton
				variant="destructive"
				label="Delete Zone"
				loading={loading}
				success={success}
				onConfirm={fakeDelete}
			/>
			<p className="text-body-md text-muted-foreground">
				Confirmed {confirms} {confirms === 1 ? "time" : "times"}
			</p>
			<Button variant="outline" onClick={() => setOpen(true)}>
				Open a destructive confirmation
			</Button>
			<ConfirmationDialog
				open={open}
				setOpen={setOpen}
				title="Delete Zone?"
				description="This Zone is deleted permanently. This cannot be undone."
				confirmLabel="Delete Zone"
				destructive
				onAction={() =>
					new Promise((resolve) =>
						window.setTimeout(() => resolve(true), FAKE_REQUEST_MS),
					)
				}
			/>
		</MotionSlot>
	);
}
