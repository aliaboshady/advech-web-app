import { describe, expect, it } from "vitest";
import type { Zone } from "./types";
import {
	toRenameZonePayload,
	toUpdateZonePayload,
	toZoneEditDraft,
	validateZoneName,
	type ZoneEditDraft,
	zoneBounds,
} from "./zone-edit";

const cairoTower: Zone = {
	id: "zone-tower",
	name: "Cairo Tower",
	kind: "CIRCLE",
	geometry: {
		type: "Point",
		coordinates: [31.224289, 30.045915],
		radiusMeters: 1500,
	},
	createdAt: "2026-11-01T09:00:00.000Z",
	updatedAt: "2026-11-20T09:00:00.000Z",
};

const ring: Array<[number, number]> = [
	[31.23, 30.04],
	[31.25, 30.04],
	[31.25, 30.06],
	[31.23, 30.04],
];

const downtown: Zone = {
	id: "zone-downtown",
	name: "Downtown",
	kind: "POLYGON",
	geometry: { type: "Polygon", coordinates: [ring] },
	createdAt: "2026-11-01T09:00:00.000Z",
	updatedAt: "2026-11-02T09:00:00.000Z",
};

describe("toZoneEditDraft", () => {
	it("gives a Point Zone its name, position and radius", () => {
		expect(toZoneEditDraft(cairoTower)).toEqual({
			name: "Cairo Tower",
			shape: {
				type: "Point",
				lat: 30.045915,
				lng: 31.224289,
				radiusMeters: 1500,
			},
		});
	});

	it("gives a Polygon Zone its name and ring", () => {
		expect(toZoneEditDraft(downtown)).toEqual({
			name: "Downtown",
			shape: { type: "Polygon", ring },
		});
	});
});

describe("validateZoneName", () => {
	it.each([
		["a".repeat(1), "zoneNameMin"],
		["a".repeat(2), null],
		["a".repeat(120), null],
		["a".repeat(121), "zoneNameMax"],
	])("judges a name of %#", (name, error) => {
		expect(validateZoneName(name)).toBe(error);
	});

	it("measures the name without its outer spaces", () => {
		expect(validateZoneName("  a  ")).toBe("zoneNameMin");
		expect(validateZoneName(`  ${"a".repeat(120)}  `)).toBe(null);
		expect(validateZoneName("   ")).toBe("zoneNameMin");
	});
});

describe("toUpdateZonePayload", () => {
	it("sends only the trimmed new name", () => {
		expect(
			toUpdateZonePayload(cairoTower, {
				...toZoneEditDraft(cairoTower),
				name: "  Zamalek  ",
			}),
		).toEqual({ name: "Zamalek" });
	});

	it("is null when nothing changed", () => {
		expect(
			toUpdateZonePayload(cairoTower, toZoneEditDraft(cairoTower)),
		).toBeNull();
	});

	it("is null for a whitespace-only rename", () => {
		expect(
			toUpdateZonePayload(cairoTower, {
				...toZoneEditDraft(cairoTower),
				name: "  Cairo Tower ",
			}),
		).toBeNull();
	});

	const moveTo = (changes: {
		lat?: number;
		lng?: number;
		radiusMeters?: number;
		name?: string;
	}): ZoneEditDraft => {
		const { name = cairoTower.name, ...shape } = changes;
		return {
			name,
			shape: {
				type: "Point",
				lat: 30.045915,
				lng: 31.224289,
				radiusMeters: 1500,
				...shape,
			},
		};
	};

	it("sends only the geometry, as [lng, lat], for a moved pin", () => {
		expect(
			toUpdateZonePayload(cairoTower, moveTo({ lat: 30.05, lng: 31.23 })),
		).toEqual({
			geometry: {
				type: "Point",
				coordinates: [31.23, 30.05],
				radiusMeters: 1500,
			},
		});
	});

	it("sends the name and the geometry together", () => {
		expect(
			toUpdateZonePayload(
				cairoTower,
				moveTo({ name: "Zamalek", lat: 30.06, radiusMeters: 800 }),
			),
		).toEqual({
			name: "Zamalek",
			geometry: {
				type: "Point",
				coordinates: [31.224289, 30.06],
				radiusMeters: 800,
			},
		});
	});

	it("keeps the saved position for a radius-only change", () => {
		expect(
			toUpdateZonePayload(
				cairoTower,
				moveTo({ lat: 30.045918, radiusMeters: 2000 }),
			),
		).toEqual({
			geometry: {
				type: "Point",
				coordinates: [31.224289, 30.045915],
				radiusMeters: 2000,
			},
		});
	});

	it("is null for a pin moved back within tolerance", () => {
		expect(
			toUpdateZonePayload(
				cairoTower,
				moveTo({ lat: 30.045923, lng: 31.224281 }),
			),
		).toBeNull();
	});

	it.each([
		["latitude", { lat: 30.045935 }],
		["longitude", { lng: 31.224309 }],
	])("counts a move in %s beyond tolerance", (_axis, change) => {
		expect(toUpdateZonePayload(cairoTower, moveTo(change))).toHaveProperty(
			"geometry",
		);
	});

	it("never sends geometry for a Polygon", () => {
		expect(
			toUpdateZonePayload(downtown, {
				name: "Wust El Balad",
				shape: moveTo({}).shape,
			}),
		).toEqual({ name: "Wust El Balad" });
	});
});

describe("zoneBounds", () => {
	it("fits a Polygon's ring", () => {
		expect(zoneBounds(downtown.geometry)).toEqual({
			north: 30.06,
			south: 30.04,
			east: 31.25,
			west: 31.23,
		});
	});

	it("fits a Point Zone's whole circle", () => {
		const bounds = zoneBounds({
			type: "Point",
			coordinates: [31, 0],
			radiusMeters: 1113.2,
		});
		expect(bounds.north).toBeCloseTo(0.01, 5);
		expect(bounds.south).toBeCloseTo(-0.01, 5);
		expect(bounds.east).toBeCloseTo(31.01, 5);
		expect(bounds.west).toBeCloseTo(30.99, 5);
	});
});

describe("toRenameZonePayload", () => {
	it("sends only the trimmed new name", () => {
		expect(toRenameZonePayload("Cairo Tower", "  Zamalek  ")).toEqual({
			name: "Zamalek",
		});
	});

	it("is null when the name did not change, even with extra spaces", () => {
		expect(toRenameZonePayload("Cairo Tower", " Cairo Tower ")).toBeNull();
	});
});
