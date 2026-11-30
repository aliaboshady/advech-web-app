import { describe, expect, it } from "vitest";
import type { Zone } from "./types";
import {
	formatZoneRadius,
	zoneKindLabelKey,
	zonesMatchingName,
} from "./zone-library";

function zoneNamed(name: string): Zone {
	return {
		id: `zone-${name}`,
		name,
		kind: "CIRCLE",
		geometry: { type: "Point", coordinates: [31.2, 30.1], radiusMeters: 500 },
		createdAt: "2026-11-01T00:00:00.000Z",
		updatedAt: "2026-11-01T00:00:00.000Z",
	};
}

describe("zonesMatchingName", () => {
	const library = [
		zoneNamed("Airport"),
		zoneNamed("Cairo Tower"),
		zoneNamed("New Cairo"),
	];

	it("keeps every Zone, in order, for an empty or blank search", () => {
		expect(zonesMatchingName(library, "")).toEqual(library);
		expect(zonesMatchingName(library, "   ")).toEqual(library);
	});

	it("keeps Zones whose name contains the search, ignoring case and outer spaces", () => {
		expect(
			zonesMatchingName(library, "  cairo ").map((zone) => zone.name),
		).toEqual(["Cairo Tower", "New Cairo"]);
	});

	it("keeps nothing when no name matches", () => {
		expect(zonesMatchingName(library, "Giza")).toEqual([]);
	});
});

describe("formatZoneRadius", () => {
	it.each([
		[50, "50 m"],
		[999, "999 m"],
		[1000, "1 km"],
		[1500, "1.5 km"],
		[2250, "2.25 km"],
		[50_000, "50 km"],
	])("shows %i meters as %s", (radiusMeters, expected) => {
		expect(formatZoneRadius(radiusMeters, "en")).toBe(expected);
	});
});

describe("zoneKindLabelKey", () => {
	it("names a CIRCLE Zone a Point", () => {
		expect(zoneKindLabelKey("CIRCLE")).toBe("zones.kind.point");
	});

	it("names a POLYGON Zone a Polygon", () => {
		expect(zoneKindLabelKey("POLYGON")).toBe("zones.kind.polygon");
	});
});
