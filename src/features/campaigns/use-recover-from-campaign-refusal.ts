import { useRouter } from "@tanstack/react-router";
import { lastListSearch } from "@/lib/last-list-search";
import { isErrorResponse } from "@/lib/utils";
import { isStaleCampaignRefusal } from "./lifecycle-refusal";

/**
 * After a lifecycle move on a Campaign page is refused, brings the screen up
 * to date: a gone Campaign leaves for the campaigns list, and a stale status
 * reloads the route. Showing the message is the caller's job.
 */
export function useRecoverFromCampaignRefusal() {
	const router = useRouter();
	return async (error: unknown) => {
		if (isErrorResponse(error) && error.code === "CAMPAIGN_NOT_FOUND") {
			await router.navigate({
				to: "/campaigns",
				search: lastListSearch("/campaigns"),
			});
		} else if (isStaleCampaignRefusal(error)) {
			await router.invalidate();
		}
	};
}
