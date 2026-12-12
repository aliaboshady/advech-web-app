import { useEffect, useState } from "react";
import useRequest from "@/hooks/useRequest";
import { BackendResponse, ErrorResponse, PaginationMeta } from "@/types";
import { ListReviewsInput, listReviews } from "./api/list-reviews";
import { DriverReview } from "./review-history";

type LoadedPage = {
	/** The request these belong to. */
	readonly requestKey: string;
	readonly reviews: readonly DriverReview[];
	readonly meta: PaginationMeta | null;
	readonly error: Error | ErrorResponse | null;
};

/** One page at a time of a Driver's Review history. */
export function useReviewHistory(driverId: string) {
	const [page, setPage] = useState(1);
	const [attempt, setAttempt] = useState(0);
	const [loaded, setLoaded] = useState<LoadedPage | null>(null);
	const { request } = useRequest<
		ListReviewsInput,
		BackendResponse<DriverReview[]>
	>(listReviews, { showErrorToast: false, showTopLoader: false });
	const requestKey = JSON.stringify([driverId, page, attempt]);
	useEffect(() => {
		let isCurrent = true;
		request({ driverId, page })
			.then((result) => {
				if (isCurrent) {
					setLoaded({
						requestKey,
						reviews: result.data ?? [],
						meta: result.meta ?? null,
						error: null,
					});
				}
			})
			.catch((error: Error | ErrorResponse) => {
				if (isCurrent) {
					// The page count stays, so the Admin can still move off this page.
					setLoaded((previous) => ({
						requestKey,
						reviews: [],
						meta: previous?.meta ?? null,
						error,
					}));
				}
			});
		return () => {
			isCurrent = false;
		};
	}, [requestKey]);
	const isLoading = loaded?.requestKey !== requestKey;
	return {
		reviews: isLoading ? [] : loaded.reviews,
		meta: loaded?.meta ?? null,
		isLoading,
		error: isLoading ? null : loaded.error,
		page,
		setPage,
		retry: (): void => {
			setAttempt((current) => current + 1);
		},
	};
}

export type ReviewHistory = ReturnType<typeof useReviewHistory>;
