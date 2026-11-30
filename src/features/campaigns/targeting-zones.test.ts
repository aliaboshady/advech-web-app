import { describe, expect, it } from "vitest";
import {
	mergeZoneOptions,
	renameZoneOption,
	withoutZone,
	withoutZoneId,
} from "./targeting-zones";

const library = [
	{ id: "zone-1", name: "Airport" },
	{ id: "zone-2", name: "Downtown" },
	{ id: "zone-3", name: "Maadi" },
];

describe("mergeZoneOptions", () => {
	it("keeps the library's name, adds saved Zones it lacks and orders by name", () => {
		expect(
			mergeZoneOptions(
				[{ id: "zone-2", name: "Downtown" }],
				[
					{ id: "zone-2", name: "Old name" },
					{ id: "zone-1", name: "Airport" },
				],
			),
		).toEqual([
			{ id: "zone-1", name: "Airport" },
			{ id: "zone-2", name: "Downtown" },
		]);
	});
});

describe("renameZoneOption", () => {
	it("updates the Zone's label and keeps the options in name order", () => {
		expect(
			renameZoneOption(library, { id: "zone-1", name: "Zamalek" }),
		).toEqual([
			{ id: "zone-2", name: "Downtown" },
			{ id: "zone-3", name: "Maadi" },
			{ id: "zone-1", name: "Zamalek" },
		]);
	});
});

describe("withoutZone", () => {
	it("removes the deleted Zone from the options", () => {
		expect(withoutZone(library, "zone-2")).toEqual([library[0], library[2]]);
	});
});

describe("withoutZoneId", () => {
	it("drops the deleted Zone from a selection and keeps the other picks", () => {
		expect(withoutZoneId(["zone-3", "zone-2"], "zone-2")).toEqual(["zone-3"]);
	});
});
