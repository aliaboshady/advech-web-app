import { beforeEach, describe, expect, it, vi } from "vitest";

const apiClient = vi.hoisted(() => vi.fn());
vi.mock("@/api/apiClient", () => ({ apiClient }));

const { listAuditEvents } = await import("./list-audit-events");
const { exportAuditEvents } = await import("./export-audit-events");

const query = {
	category: "auth" as const,
	from: "2026-12-11T12:00:00.000Z",
	to: "2026-12-12T12:00:00.000Z",
};

describe("listAuditEvents", () => {
	beforeEach(() => apiClient.mockReset().mockResolvedValue({ data: [] }));

	it("asks for one page with the filters", async () => {
		await listAuditEvents({ query, page: 2 });
		expect(apiClient).toHaveBeenCalledWith(
			"admin/audit-events?page=2&limit=20&sortOrder=DESC&category=auth&from=2026-12-11T12%3A00%3A00.000Z&to=2026-12-12T12%3A00%3A00.000Z",
			{ method: "GET" },
		);
	});
});

describe("exportAuditEvents", () => {
	beforeEach(() => apiClient.mockReset());

	it("sends the list's filters with no page or limit, and keeps the raw response", async () => {
		apiClient.mockResolvedValue(new Response("﻿id\n", { status: 200 }));
		await exportAuditEvents(query);
		expect(apiClient).toHaveBeenCalledWith(
			"admin/audit-events/export?category=auth&from=2026-12-11T12%3A00%3A00.000Z&to=2026-12-12T12%3A00%3A00.000Z",
			{ method: "GET", skipParseJson: true },
		);
	});

	it("returns the file's bytes as they came, byte-order mark included", async () => {
		const csv = "﻿id,actorName\ncm4,سارة علي\n";
		apiClient.mockResolvedValue(
			new Response(csv, {
				status: 200,
				headers: { "Content-Type": "text/csv; charset=utf-8" },
			}),
		);
		const result = await exportAuditEvents(query);
		expect(result.error).toBeUndefined();
		const bytes = new Uint8Array(await (result.data as Blob).arrayBuffer());
		expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
		expect(new TextDecoder().decode(bytes)).toBe(csv.slice(1));
	});

	it("returns the backend's error and no file when the export is refused", async () => {
		apiClient.mockResolvedValue(
			new Response(
				JSON.stringify({
					success: false,
					error: { code: "AUDIT_EXPORT_TOO_LARGE", message: "Too many" },
				}),
				{ status: 422, headers: { "Content-Type": "application/json" } },
			),
		);
		const result = await exportAuditEvents(query);
		expect(result.data).toBeUndefined();
		expect(result.error?.code).toBe("AUDIT_EXPORT_TOO_LARGE");
	});

	it("fails plainly when an error has no JSON body", async () => {
		apiClient.mockResolvedValue(new Response("Bad gateway", { status: 502 }));
		await expect(exportAuditEvents(query)).rejects.toThrow();
	});
});
