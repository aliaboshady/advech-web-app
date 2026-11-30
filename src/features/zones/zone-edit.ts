import { ZONE_NAME_MAX_LENGTH, ZONE_NAME_MIN_LENGTH } from "./draft-point";
import { UpdateZonePayload, Zone, ZoneGeometry } from "./types";

/** A saved Zone's shape as the edit screen holds it. */
export type ZoneDraftShape =
	| { type: "Point"; lat: number; lng: number; radiusMeters: number }
	/** Read-only: the web never draws Polygons. */
	| { type: "Polygon"; ring: Array<[number, number]> };

export type ZoneEditDraft = {
	name: string;
	shape: ZoneDraftShape;
};

export function toZoneEditDraft({ name, geometry }: Zone): ZoneEditDraft {
	if (geometry.type === "Polygon") {
		return {
			name,
			shape: { type: "Polygon", ring: geometry.coordinates[0] },
		};
	}
	const [lng, lat] = geometry.coordinates;
	return {
		name,
		shape: {
			type: "Point",
			lat,
			lng,
			radiusMeters: geometry.radiusMeters,
		},
	};
}

/** Why a Zone can't take this name, as an `errors.*` key; null when it can. */
export function validateZoneName(
	name: string,
): "zoneNameMin" | "zoneNameMax" | null {
	const { length } = name.trim();
	if (length < ZONE_NAME_MIN_LENGTH) {
		return "zoneNameMin";
	}
	return length > ZONE_NAME_MAX_LENGTH ? "zoneNameMax" : null;
}

/** What saving the draft would change, or null when that is nothing. */
export function toUpdateZonePayload(
	saved: Zone,
	draft: Pick<ZoneEditDraft, "name">,
): UpdateZonePayload | null {
	const name = draft.name.trim();
	return name === saved.name.trim() ? null : { name };
}

const METERS_PER_DEGREE = 111_320;

/** The box the map fits to show the whole Zone. */
export function zoneBounds(geometry: ZoneGeometry): {
	north: number;
	south: number;
	east: number;
	west: number;
} {
	if (geometry.type === "Polygon") {
		const lngs = geometry.coordinates[0].map(([lng]) => lng);
		const lats = geometry.coordinates[0].map(([, lat]) => lat);
		return {
			north: Math.max(...lats),
			south: Math.min(...lats),
			east: Math.max(...lngs),
			west: Math.min(...lngs),
		};
	}
	const [lng, lat] = geometry.coordinates;
	const latSpan = geometry.radiusMeters / METERS_PER_DEGREE;
	// A degree of longitude shrinks away from the equator.
	const lngSpan = latSpan / Math.cos((lat * Math.PI) / 180);
	return {
		north: lat + latSpan,
		south: lat - latSpan,
		east: lng + lngSpan,
		west: lng - lngSpan,
	};
}
