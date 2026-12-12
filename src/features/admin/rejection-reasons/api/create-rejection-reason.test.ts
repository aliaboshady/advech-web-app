import { describe, expect, it, vi } from "vitest";

const apiClient = vi.hoisted(() => vi.fn(() => Promise.resolve({})));
vi.mock("@/api/apiClient", () => ({ apiClient }));

const { createRejectionReason } = await import("./create-rejection-reason");

describe("createRejectionReason", () => {
	it("posts the new reason to the catalog", async () => {
		const body = {
			key: "image-unreadable",
			labelAr: "الصورة غير واضحة",
			labelEn: "The image is blurry",
			documentTypeKeys: ["NATIONAL_ID_FRONT"],
		};
		await createRejectionReason(body);
		expect(apiClient).toHaveBeenCalledWith("admin/rejection-reasons", {
			method: "POST",
			body: JSON.stringify(body),
		});
	});
});
