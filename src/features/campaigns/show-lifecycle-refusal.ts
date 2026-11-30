import { toast } from "react-toastify";
import { lifecycleRefusalMessage } from "./lifecycle-refusal";

/**
 * Shows why a lifecycle move failed. Its requests turn off useRequest's own
 * error toast so every surface shows the same message, current status included.
 */
export function showLifecycleRefusal(error: unknown, language: string): void {
	const message = lifecycleRefusalMessage(error, language);
	if (message) {
		toast.error(message);
	}
}
