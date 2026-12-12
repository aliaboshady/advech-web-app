import { describe, expect, it } from "vitest";
import { groupEventsByDay } from "./audit-day-groups";

const NOW = new Date(2026, 5, 17, 15, 0);

const at = (id: string, date: Date) => ({
	id,
	occurredAt: date.toISOString(),
});

describe("groupEventsByDay", () => {
	it("groups by local day, newest first, keeping each day's order", () => {
		const groups = groupEventsByDay(
			[
				at("a", new Date(2026, 5, 17, 9, 5)),
				at("b", new Date(2026, 5, 17, 0, 1)),
				at("c", new Date(2026, 5, 16, 23, 59)),
				at("d", new Date(2026, 5, 15, 8, 47)),
			],
			NOW,
		);
		expect(
			groups.map((group) => group.events.map((event) => event.id)),
		).toEqual([["a", "b"], ["c"], ["d"]]);
	});

	it("names today, yesterday and older days", () => {
		const groups = groupEventsByDay(
			[
				at("a", new Date(2026, 5, 17, 9)),
				at("b", new Date(2026, 5, 16, 9)),
				at("c", new Date(2026, 5, 15, 9)),
			],
			NOW,
		);
		expect(groups.map((group) => group.heading.kind)).toEqual([
			"today",
			"yesterday",
			"day",
		]);
		expect(groups[2].heading.day).toEqual(new Date(2026, 5, 15));
	});

	it("shows the year only when it is not this year", () => {
		const groups = groupEventsByDay(
			[at("a", new Date(2026, 0, 2, 9)), at("b", new Date(2025, 11, 31, 9))],
			NOW,
		);
		expect(groups.map((group) => group.heading.showYear)).toEqual([
			false,
			true,
		]);
	});

	it("calls 31 December yesterday on 1 January", () => {
		const groups = groupEventsByDay(
			[at("a", new Date(2025, 11, 31, 22))],
			new Date(2026, 0, 1, 1),
		);
		expect(groups[0].heading.kind).toBe("yesterday");
	});

	it("puts a day's events in one group even when they arrive out of order", () => {
		const groups = groupEventsByDay(
			[
				at("a", new Date(2026, 5, 17, 9)),
				at("b", new Date(2026, 5, 16, 9)),
				at("c", new Date(2026, 5, 17, 8)),
			],
			NOW,
		);
		expect(groups).toHaveLength(2);
		expect(groups[0].events.map((event) => event.id)).toEqual(["a", "c"]);
	});
});
