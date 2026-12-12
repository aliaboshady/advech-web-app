import { describe, expect, it } from "vitest";
import { latestOnly } from "./latest-only";

function deferredRequest() {
	const calls: Array<(value: string) => void> = [];
	const request = () =>
		new Promise<string>((resolve) => {
			calls.push(resolve);
		});
	return { calls, request: latestOnly(request) };
}

describe("latestOnly", () => {
	it("answers an overtaken call with the newest result", async () => {
		const { calls, request } = deferredRequest();
		const first = request(undefined);
		const second = request(undefined);
		calls[1]("page 2");
		calls[0]("page 1");
		expect(await first).toBe("page 2");
		expect(await second).toBe("page 2");
	});

	it("waits for the newest call when an older one answers first", async () => {
		const { calls, request } = deferredRequest();
		const first = request(undefined);
		const second = request(undefined);
		calls[0]("page 1");
		calls[1]("page 2");
		expect(await first).toBe("page 2");
		expect(await second).toBe("page 2");
	});

	it("follows a chain of overtaking calls to the newest result", async () => {
		const { calls, request } = deferredRequest();
		const first = request(undefined);
		request(undefined);
		calls[0]("page 1");
		await new Promise((resolve) => setTimeout(resolve));
		request(undefined);
		calls[1]("page 2");
		calls[2]("page 3");
		expect(await first).toBe("page 3");
	});
});
