import NoDataFound from "@/components/NoDataFound";

type Props = {
	/** Neither a status nor a search narrows the queue. */
	readonly isWholeList: boolean;
	readonly empty: { readonly title: string; readonly description: string };
	readonly noMatch: { readonly title: string; readonly description: string };
};

/** What a review queue says when it has no rows. Neither case has an action. */
export function QueueEmptyState({ isWholeList, empty, noMatch }: Props) {
	const { title, description } = isWholeList ? empty : noMatch;
	return <NoDataFound title={title} description={description} />;
}
