import { describe, expect, it } from "vitest";
import { buildApiUrl } from "./api-url";

const BASE = "https://api.example.test/api/v1";

describe("buildApiUrl", () => {
	it("joins an absolute base and an endpoint", () => {
		expect(buildApiUrl("auth/admin/login", BASE)).toBe(
			"https://api.example.test/api/v1/auth/admin/login",
		);
	});

	it("drops a trailing slash on the base and a leading slash on the endpoint", () => {
		expect(buildApiUrl("/auth/refresh", `${BASE}/`)).toBe(
			"https://api.example.test/api/v1/auth/refresh",
		);
	});

	it("refuses a missing base instead of building a relative undefined URL", () => {
		expect(() => buildApiUrl("auth/admin/login", "")).toThrow(/VITE_API_URL/);
		expect(() => buildApiUrl("auth/admin/login", "undefined")).toThrow(
			/VITE_API_URL/,
		);
	});
});
