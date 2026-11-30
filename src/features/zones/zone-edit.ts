import { ZONE_NAME_MAX_LENGTH, ZONE_NAME_MIN_LENGTH } from "./draft-point";
import {
	PointZoneGeometry,
	UpdateZonePayload,
	Zone,
	ZoneGeometry,
} from "./types";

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

/** In degrees, about a meter: a pin dropped back this close has not moved. */
const POSITION_TOLERANCE_DEGREES = 1e-5;

function toUpdatedGeometry(
	saved: ZoneGeometry,
	shape: ZoneDraftShape,
): PointZoneGeometry | null {
	if (saved.type !== "Point" || shape.type !== "Point") {
		return null;
	}
	const [lng, lat] = saved.coordinates;
	const hasMoved =
		Math.abs(shape.lng - lng) > POSITION_TOLERANCE_DEGREES ||
		Math.abs(shape.lat - lat) > POSITION_TOLERANCE_DEGREES;
	if (!hasMoved && shape.radiusMeters === saved.radiusMeters) {
		return null;
	}
	return {
		type: "Point",
		// A radius change alone must not nudge the Zone.
		coordinates: hasMoved ? [shape.lng, shape.lat] : saved.coordinates,
		radiusMeters: shape.radiusMeters,
	};
}

/** What renaming a Zone would change, or null when the name is the same. */
export function toRenameZonePayload(
	savedName: string,
	name: string,
): Pick<UpdateZonePayload, "name"> | null {
	const trimmed = name.trim();
	return trimmed === savedName.trim() ? null : { name: trimmed };
}

/** What saving the draft would change, or null when that is nothing. */
export function toUpdateZonePayload(
	saved: Zone,
	draft: ZoneEditDraft,
): UpdateZonePayload | null {
	const geometry = toUpdatedGeometry(saved.geometry, draft.shape);
	const changes: UpdateZonePayload = {
		...toRenameZonePayload(saved.name, draft.name),
		...(geometry ? { geometry } : {}),
	};
	return Object.keys(changes).length > 0 ? changes : null;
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
