import { describe, expect, it } from "vitest";
import {
	auditExportParams,
	auditListParams,
	buildAuditQuery,
	customRangeIssue,
	parseAuditLogSearch,
} from "./audit-log-search";

// A local time, so the day boundaries below hold in any time zone.
const NOW = new Date(2026, 11, 12, 15, 30, 0, 0);

describe("parseAuditLogSearch", () => {
	it("opens on All and the last 24 hours, with neither in the URL", () => {
		expect(parseAuditLogSearch({})).toEqual({});
	});

	it("keeps a known category and range", () => {
		expect(parseAuditLogSearch({ category: "access", range: "7d" })).toEqual({
			category: "access",
			range: "7d",
		});
		expect(parseAuditLogSearch({ range: "any" })).toEqual({ range: "any" });
	});

	it("falls back to All and the last 24 hours for unknown values", () => {
		expect(parseAuditLogSearch({ category: "sessions", range: "1y" })).toEqual(
			{},
		);
		expect(parseAuditLogSearch({ category: "all", range: "24h" })).toEqual({});
	});

	it("keeps a custom range with both days, in order", () => {
		expect(
			parseAuditLogSearch({
				range: "custom",
				start: "2026-12-01",
				end: "2026-12-05",
			}),
		).toEqual({ range: "custom", start: "2026-12-01", end: "2026-12-05" });
		expect(
			parseAuditLogSearch({
				range: "custom",
				start: "2026-12-05",
				end: "2026-12-05",
			}),
		).toEqual({ range: "custom", start: "2026-12-05", end: "2026-12-05" });
	});

	it("drops a custom range that is missing a day, invalid or backwards", () => {
		const custom = (start: unknown, end: unknown) =>
			parseAuditLogSearch({ range: "custom", start, end });
		expect(custom("2026-12-01", undefined)).toEqual({});
		expect(custom("2026-02-30", "2026-03-01")).toEqual({});
		expect(custom("yesterday", "2026-03-01")).toEqual({});
		expect(custom("2026-12-05", "2026-12-01")).toEqual({});
	});

	it("ignores start and end outside a custom range", () => {
		expect(
			parseAuditLogSearch({
				range: "7d",
				start: "2026-12-01",
				end: "2026-12-05",
			}),
		).toEqual({ range: "7d" });
	});
});

describe("customRangeIssue", () => {
	it("needs both days, the last not before the first", () => {
		expect(customRangeIssue(undefined, undefined)).toBe("incomplete");
		expect(customRangeIssue(new Date(2026, 11, 1), undefined)).toBe(
			"incomplete",
		);
		expect(customRangeIssue(new Date(2026, 11, 5), new Date(2026, 11, 1))).toBe(
			"end-before-start",
		);
		expect(
			customRangeIssue(new Date(2026, 11, 1, 18), new Date(2026, 11, 1, 9)),
		).toBeNull();
		expect(customRangeIssue(new Date(2026, 11, 1), new Date(2026, 11, 5))).toBe(
			null,
		);
	});
});

describe("buildAuditQuery", () => {
	it("covers the last 24 hours up to the moment the list loads", () => {
		expect(buildAuditQuery({}, NOW)).toEqual({
			from: new Date(2026, 11, 11, 15, 30).toISOString(),
			to: NOW.toISOString(),
		});
	});

	it("covers the last 7 and 30 days", () => {
		expect(buildAuditQuery({ range: "7d" }, NOW).from).toBe(
			new Date(2026, 11, 5, 15, 30).toISOString(),
		);
		expect(buildAuditQuery({ range: "30d" }, NOW).from).toBe(
			new Date(2026, 10, 12, 15, 30).toISOString(),
		);
	});

	it("sends no start for any dates, but still fixes the end", () => {
		expect(buildAuditQuery({ range: "any" }, NOW)).toEqual({
			to: NOW.toISOString(),
		});
	});

	it("sends the category, and none for All", () => {
		expect(buildAuditQuery({ category: "auth" }, NOW).category).toBe("auth");
		expect(buildAuditQuery({}, NOW)).not.toHaveProperty("category");
	});

	it("runs a custom range from its first day's start to its last day's end, in local time", () => {
		expect(
			buildAuditQuery(
				{ range: "custom", start: "2026-11-01", end: "2026-11-05" },
				NOW,
			),
		).toEqual({
			from: new Date(2026, 10, 1, 0, 0, 0, 0).toISOString(),
			to: new Date(2026, 10, 5, 23, 59, 59, 999).toISOString(),
		});
	});

	it("ends a custom range that includes today at the moment the list loads", () => {
		expect(
			buildAuditQuery(
				{ range: "custom", start: "2026-12-10", end: "2026-12-12" },
				NOW,
			).to,
		).toBe(NOW.toISOString());
	});
});

describe("audit query params", () => {
	const query = buildAuditQuery({ category: "drivers", range: "7d" }, NOW);

	it("asks the list for one page, newest first, with the filters", () => {
		const params = auditListParams(query, 3);
		expect(Object.fromEntries(params)).toEqual({
			page: "3",
			limit: "20",
			sortOrder: "DESC",
			category: "drivers",
			from: query.from,
			to: query.to,
		});
	});

	it("exports the same filters with no page or limit", () => {
		const params = auditExportParams(query);
		expect(Object.fromEntries(params)).toEqual({
			category: "drivers",
			from: query.from,
			to: query.to,
		});
	});

	it("leaves out what the query does not set", () => {
		const params = auditExportParams(buildAuditQuery({ range: "any" }, NOW));
		expect([...params.keys()]).toEqual(["to"]);
	});
});
