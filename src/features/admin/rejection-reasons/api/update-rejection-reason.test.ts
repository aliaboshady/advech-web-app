import { describe, expect, it, vi } from "vitest";

const apiClient = vi.hoisted(() => vi.fn(() => Promise.resolve({})));
vi.mock("@/api/apiClient", () => ({ apiClient }));

const { updateRejectionReason } = await import("./update-rejection-reason");

describe("updateRejectionReason", () => {
	it("patches labels and document types without sending the key", async () => {
		const body = {
			labelAr: "الصورة غير واضحة",
			labelEn: "The image is blurry",
			documentTypeKeys: [],
		};
		await updateRejectionReason({ key: "image/unreadable", body });
		expect(apiClient).toHaveBeenCalledWith(
			"admin/rejection-reasons/image%2Funreadable",
			{
				method: "PATCH",
				body: JSON.stringify(body),
			},
		);
	});

	it("patches active to retire or restore", async () => {
		await updateRejectionReason({
			key: "image-unreadable",
			body: { active: false },
		});
		expect(apiClient).toHaveBeenCalledWith(
			"admin/rejection-reasons/image-unreadable",
			{
				method: "PATCH",
				body: JSON.stringify({ active: false }),
			},
		);
	});
});
