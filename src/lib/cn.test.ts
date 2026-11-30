import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
	it("keeps a type-scale class next to a colour class", () => {
		expect(cn("text-label-caps", "text-muted-foreground")).toBe(
			"text-label-caps text-muted-foreground",
		);
		expect(cn("text-body-md text-primary")).toBe("text-body-md text-primary");
	});

	it("lets a later type-scale class replace an earlier size", () => {
		expect(cn("text-sm font-medium", "text-label-caps")).toBe(
			"font-medium text-label-caps",
		);
	});
});
