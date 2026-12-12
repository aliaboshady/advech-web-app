import { describe, expect, it } from "vitest";
import { ValidationError } from "yup";
import { rejectionReasonValidationSchema } from "./rejection-reason-validation";

const validCreate = {
	key: "image-unreadable",
	labelAr: "الصورة غير واضحة",
	labelEn: "The image is blurry",
	documentTypeKeys: [] as string[],
};

async function fieldErrors(
	mode: "create" | "edit",
	values: Partial<typeof validCreate>,
): Promise<Record<string, string>> {
	try {
		await rejectionReasonValidationSchema(mode).validate(
			{ ...validCreate, ...values },
			{ abortEarly: false },
		);
		return {};
	} catch (error) {
		if (!(error instanceof ValidationError)) {
			throw error;
		}
		const messages: Record<string, string> = {};
		for (const issue of error.inner) {
			if (issue.path && !messages[issue.path]) {
				messages[issue.path] = issue.message;
			}
		}
		return messages;
	}
}

describe("rejection reason validation", () => {
	it("accepts both labels of 1 to 200 characters after trimming", async () => {
		await expect(
			rejectionReasonValidationSchema("create").validate(validCreate),
		).resolves.toMatchObject({
			labelAr: "الصورة غير واضحة",
			labelEn: "The image is blurry",
		});
		expect(
			await fieldErrors("create", {
				labelAr: "أ",
				labelEn: "A".repeat(200),
			}),
		).toEqual({});
	});

	it("rejects a missing Arabic or English label", async () => {
		expect(await fieldErrors("create", { labelAr: "" })).toEqual({
			labelAr: "rejectionReasonLabelArRequired",
		});
		expect(await fieldErrors("create", { labelEn: "   " })).toEqual({
			labelEn: "rejectionReasonLabelEnRequired",
		});
	});

	it("rejects a label longer than 200 characters", async () => {
		expect(await fieldErrors("create", { labelEn: "A".repeat(201) })).toEqual({
			labelEn: "rejectionReasonLabelEnMax",
		});
		expect(await fieldErrors("create", { labelAr: "أ".repeat(201) })).toEqual({
			labelAr: "rejectionReasonLabelArMax",
		});
	});

	it("validates the key on create and ignores it on edit", async () => {
		expect(await fieldErrors("create", { key: "Image" })).toEqual({
			key: "rejectionReasonKeyInvalid",
		});
		expect(await fieldErrors("create", { key: "" })).toEqual({
			key: "rejectionReasonKeyRequired",
		});
		expect(await fieldErrors("edit", { key: "Image" })).toEqual({});
	});
});
