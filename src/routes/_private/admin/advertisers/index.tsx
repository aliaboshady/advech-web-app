import { createFileRoute } from "@tanstack/react-router";
import { parseAdvertiserQueueSearch } from "@/features/admin/advertisers/list-search";
import { AdvertiserQueuePage } from "@/features/admin/advertisers/pages/AdvertiserQueuePage";

export const Route = createFileRoute("/_private/admin/advertisers/")({
	validateSearch: parseAdvertiserQueueSearch,
	component: AdvertiserQueueRoute,
});

function AdvertiserQueueRoute() {
	return <AdvertiserQueuePage />;
}
