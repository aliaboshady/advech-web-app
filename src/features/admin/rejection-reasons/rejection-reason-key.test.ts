import { describe, expect, it } from "vitest";
import { rejectionReasonKeyIssue } from "./rejection-reason-key";

describe("rejectionReasonKeyIssue", () => {
	it("accepts lowercase words joined by single hyphens, up to 64 characters", () => {
		expect(rejectionReasonKeyIssue("a")).toBeNull();
		expect(rejectionReasonKeyIssue("image-unreadable")).toBeNull();
		expect(rejectionReasonKeyIssue("zone-1")).toBeNull();
		expect(rejectionReasonKeyIssue("a".repeat(64))).toBeNull();
	});

	it("rejects an empty key", () => {
		expect(rejectionReasonKeyIssue("")).toBe("empty");
	});

	it("rejects a key longer than 64 characters", () => {
		expect(rejectionReasonKeyIssue("a".repeat(65))).toBe("too-long");
	});

	it("rejects uppercase letters, spaces, underscores and punctuation", () => {
		expect(rejectionReasonKeyIssue("Image")).toBe("invalid");
		expect(rejectionReasonKeyIssue("image unreadable")).toBe("invalid");
		expect(rejectionReasonKeyIssue("image_unreadable")).toBe("invalid");
		expect(rejectionReasonKeyIssue("image.unreadable")).toBe("invalid");
	});

	it("rejects a leading, trailing or doubled hyphen", () => {
		expect(rejectionReasonKeyIssue("-image")).toBe("invalid");
		expect(rejectionReasonKeyIssue("image-")).toBe("invalid");
		expect(rejectionReasonKeyIssue("image--unreadable")).toBe("invalid");
	});
});
