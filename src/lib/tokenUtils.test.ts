import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("js-cookie", () => ({
	default: { get: () => "refresh-1", set: () => {}, remove: () => {} },
}));

beforeAll(() => {
	vi.stubGlobal("window", { location: { protocol: "https:" } });
	vi.stubEnv("VITE_API_URL", "https://api.example.test/api/v1");
});
afterAll(() => {
	vi.unstubAllGlobals();
	vi.unstubAllEnvs();
});

describe("refreshAccessToken", () => {
	// The backend rotates the refresh token and ends the session when one is used twice.
	it("sends one request for callers asking at the same time, then allows another", async () => {
		const fetchRefresh = vi.fn(async () => ({
			ok: true,
			json: async () => ({ data: { accessToken: "a", refreshToken: "r" } }),
		}));
		vi.stubGlobal("fetch", fetchRefresh);
		const { refreshAccessToken } = await import("./tokenUtils");

		const results = await Promise.all([
			refreshAccessToken(),
			refreshAccessToken(),
		]);

		expect(results).toEqual([true, true]);
		expect(fetchRefresh).toHaveBeenCalledTimes(1);
		await refreshAccessToken();
		expect(fetchRefresh).toHaveBeenCalledTimes(2);
	});
});
