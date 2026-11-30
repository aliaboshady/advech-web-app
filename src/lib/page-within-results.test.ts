import { describe, expect, it } from "vitest";
import { pageWithinResults } from "./page-within-results";

const meta = (page: number, total: number, limit = 10) => ({
	page,
	limit,
	total,
	totalPages: Math.ceil(total / limit),
});

describe("pageWithinResults", () => {
	it("keeps a page that still has rows", () => {
		expect(pageWithinResults(2, meta(2, 11))).toBe(2);
	});

	it("steps back to the last page when the current one is now past the end", () => {
		// The only row on page 3 was deleted: 20 rows left over two pages.
		expect(pageWithinResults(3, meta(3, 20))).toBe(2);
	});

	it("steps back when the backend answers a page past the end with its last page", () => {
		// Page 3 was asked for; a clamping backend returns page 2 of 2.
		expect(pageWithinResults(3, meta(2, 20))).toBe(2);
	});

	it("goes to the first page when a clamping backend finds nothing left", () => {
		expect(pageWithinResults(2, meta(1, 0))).toBe(1);
	});

	it("keeps a page the stale results of an earlier page still reach", () => {
		// Moving from page 3 to 4 while page 3's results (4 pages) are shown.
		expect(pageWithinResults(4, meta(3, 40))).toBe(4);
	});

	it("goes to the first page when nothing is left", () => {
		expect(pageWithinResults(2, meta(2, 0))).toBe(1);
	});

	it("stays put when the results belong to a different page than the one shown", () => {
		expect(pageWithinResults(3, meta(2, 0))).toBe(3);
	});

	it("stays put while there are no results yet", () => {
		expect(pageWithinResults(4, undefined)).toBe(4);
	});
});
