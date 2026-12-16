import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { MotionSlot } from "./MotionSlot";

const FAKE_REQUEST_MS = 1200;

/** A fake request: pending for a moment, then the outcome. */
function useFakeRequest(succeeds: boolean) {
	const [loading, setLoading] = useState(false);
	const [success, setSuccess] = useState(false);
	const run = () => {
		setSuccess(false);
		setLoading(true);
		window.setTimeout(() => {
			setSuccess(succeeds);
			setLoading(false);
			if (!succeeds) toast.error("The request failed.");
		}, FAKE_REQUEST_MS);
	};
	return { loading, success, run };
}

export function ButtonToProgressDemo() {
	const saves = useFakeRequest(true);
	const fails = useFakeRequest(false);
	return (
		<MotionSlot
			title="Button to progress"
			rule="A button that sends a request narrows into a pending state, briefly shows a check on success, then returns to its label."
		>
			<Button
				loading={saves.loading}
				success={saves.success}
				onClick={saves.run}
			>
				Save (succeeds)
			</Button>
			<Button
				variant="outline"
				loading={fails.loading}
				success={fails.success}
				onClick={fails.run}
			>
				Save (fails)
			</Button>
		</MotionSlot>
	);
}
