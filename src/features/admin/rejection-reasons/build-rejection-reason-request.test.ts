import { describe, expect, it } from "vitest";
import {
	buildCreateRejectionReasonBody,
	buildRetireRejectionReasonBody,
	buildUpdateRejectionReasonBody,
} from "./build-rejection-reason-request";

const values = {
	key: "  image-unreadable  ",
	labelAr: "  الصورة غير واضحة  ",
	labelEn: "  The image is blurry  ",
	documentTypeKeys: ["NATIONAL_ID_FRONT", "VEHICLE_LICENSE"],
};

describe("buildCreateRejectionReasonBody", () => {
	it("sends a trimmed key, both labels and the chosen document types", () => {
		expect(buildCreateRejectionReasonBody(values)).toEqual({
			key: "image-unreadable",
			labelAr: "الصورة غير واضحة",
			labelEn: "The image is blurry",
			documentTypeKeys: ["NATIONAL_ID_FRONT", "VEHICLE_LICENSE"],
		});
	});

	it("sends an empty document type list when none are chosen", () => {
		expect(
			buildCreateRejectionReasonBody({ ...values, documentTypeKeys: [] }),
		).toEqual({
			key: "image-unreadable",
			labelAr: "الصورة غير واضحة",
			labelEn: "The image is blurry",
			documentTypeKeys: [],
		});
	});

	it("does not build a body when the key is empty, too long or not kebab-case", () => {
		expect(buildCreateRejectionReasonBody({ ...values, key: "" })).toBeNull();
		expect(
			buildCreateRejectionReasonBody({ ...values, key: "a".repeat(65) }),
		).toBeNull();
		expect(
			buildCreateRejectionReasonBody({ ...values, key: "Image" }),
		).toBeNull();
		expect(
			buildCreateRejectionReasonBody({ ...values, key: "image_unreadable" }),
		).toBeNull();
	});
});

describe("buildUpdateRejectionReasonBody", () => {
	it("sends both labels and the document types", () => {
		expect(buildUpdateRejectionReasonBody(values)).toEqual({
			labelAr: "الصورة غير واضحة",
			labelEn: "The image is blurry",
			documentTypeKeys: ["NATIONAL_ID_FRONT", "VEHICLE_LICENSE"],
		});
	});

	it("never sends the key or the active flag", () => {
		const body = buildUpdateRejectionReasonBody({
			...values,
			documentTypeKeys: [],
		});
		expect(body).toEqual({
			labelAr: "الصورة غير واضحة",
			labelEn: "The image is blurry",
			documentTypeKeys: [],
		});
		expect(body).not.toHaveProperty("key");
		expect(body).not.toHaveProperty("active");
	});
});

describe("buildRetireRejectionReasonBody", () => {
	it("retires a reason by setting active to false", () => {
		expect(buildRetireRejectionReasonBody(false)).toEqual({ active: false });
	});

	it("restores a reason by setting active to true", () => {
		expect(buildRetireRejectionReasonBody(true)).toEqual({ active: true });
	});
});
