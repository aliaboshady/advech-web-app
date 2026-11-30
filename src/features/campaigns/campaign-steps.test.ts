import { describe, expect, it } from "vitest";
import { getCampaignSteps } from "./campaign-steps";

function states(...args: Parameters<typeof getCampaignSteps>) {
	return getCampaignSteps(...args).map((step) => step.state);
}

describe("getCampaignSteps", () => {
	it("locks every step after Identity before the first save", () => {
		expect(states({ current: "identity" })).toEqual([
			"current",
			"locked",
			"locked",
			"locked",
		]);
	});

	it("marks a step with a missing field has-gaps and the rest done", () => {
		expect(states({ current: "identity", missing: ["inclusionZone"] })).toEqual(
			["current", "has-gaps", "done", "has-gaps"],
		);
	});

	it("marks every other step done once nothing is missing", () => {
		expect(states({ current: "targeting", missing: [] })).toEqual([
			"done",
			"current",
			"done",
			"done",
		]);
	});

	it("shows the current step as current even with gaps", () => {
		expect(states({ current: "creative", missing: ["creative"] })).toEqual([
			"done",
			"done",
			"current",
			"has-gaps",
		]);
	});

	it("gives a gap no step owns to Review only", () => {
		expect(states({ current: "identity", missing: ["notAThing"] })).toEqual([
			"current",
			"done",
			"done",
			"has-gaps",
		]);
	});
});
