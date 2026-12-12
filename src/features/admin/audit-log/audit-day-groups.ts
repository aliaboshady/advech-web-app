export type DayHeading = {
	/** `today` and `yesterday` read "Today, Jun 17"; `day` reads "Jun 15". */
	readonly kind: "today" | "yesterday" | "day";
	/** The local day, at midnight. */
	readonly day: Date;
	readonly showYear: boolean;
};

export type DayGroup<E> = {
	readonly key: string;
	readonly heading: DayHeading;
	readonly events: readonly E[];
};

function localMidnight(date: Date): Date {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function sameDay(left: Date, right: Date): boolean {
	return localMidnight(left).getTime() === localMidnight(right).getTime();
}

/**
 * Events under one heading per local day, in the order the days first appear.
 * The list arrives newest first, so the days do too.
 */
export function groupEventsByDay<E extends { readonly occurredAt: string }>(
	events: readonly E[],
	now: Date,
): readonly DayGroup<E>[] {
	const yesterday = localMidnight(now);
	yesterday.setDate(yesterday.getDate() - 1);
	const groups = new Map<string, { heading: DayHeading; events: E[] }>();
	for (const event of events) {
		const day = localMidnight(new Date(event.occurredAt));
		const key = day.toDateString();
		const group = groups.get(key);
		if (group) {
			group.events.push(event);
			continue;
		}
		const kind = sameDay(day, now)
			? "today"
			: sameDay(day, yesterday)
				? "yesterday"
				: "day";
		groups.set(key, {
			heading: {
				kind,
				day,
				showYear: day.getFullYear() !== now.getFullYear(),
			},
			events: [event],
		});
	}
	return [...groups].map(([key, group]) => ({ key, ...group }));
}
