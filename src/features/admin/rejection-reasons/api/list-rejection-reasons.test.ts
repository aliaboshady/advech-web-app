import { describe, expect, it, vi } from "vitest";

const apiClient = vi.hoisted(() => vi.fn(() => Promise.resolve({})));
vi.mock("@/api/apiClient", () => ({ apiClient }));

const { listCatalogRejectionReasons } = await import(
	"./list-rejection-reasons"
);

describe("listCatalogRejectionReasons", () => {
	it("asks for every reason, retired ones included", async () => {
		await listCatalogRejectionReasons();
		expect(apiClient).toHaveBeenCalledWith(
			"admin/rejection-reasons?includeRetired=true",
			{ method: "GET" },
		);
	});
});
