import { describe, expect, it, vi } from "vitest";

const apiClient = vi.hoisted(() => vi.fn(() => Promise.resolve({})));
vi.mock("@/api/apiClient", () => ({ apiClient }));

const { listReviews } = await import("./list-reviews");

describe("listReviews", () => {
	it("asks for one page of the Driver's Reviews, unlogged", async () => {
		await listReviews({ driverId: "drv/1", page: 2 });
		expect(apiClient).toHaveBeenCalledWith(
			"admin/drivers/drv%2F1/reviews?page=2&limit=10",
			{ method: "GET", skipDevLog: true },
		);
	});
});
