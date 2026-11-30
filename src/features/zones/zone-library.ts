import { Zone, ZoneKind } from "./types";

/**
 * The Zones whose name contains the search, ignoring case and outer spaces,
 * in their library order. A blank search keeps them all.
 */
export function zonesMatchingName(
	zones: readonly Zone[],
	search: string,
): Zone[] {
	const needle = search.trim().toLocaleLowerCase();
	if (needle === "") {
		return [...zones];
	}
	return zones.filter((zone) => zone.name.toLocaleLowerCase().includes(needle));
}

const METERS_PER_KILOMETER = 1000;

/** A Point Zone's radius: meters below 1,000, kilometers from 1,000 up. */
export function formatZoneRadius(
	radiusMeters: number,
	language: string,
): string {
	if (radiusMeters < METERS_PER_KILOMETER) {
		return new Intl.NumberFormat(language, {
			style: "unit",
			unit: "meter",
			maximumFractionDigits: 0,
		}).format(radiusMeters);
	}
	return new Intl.NumberFormat(language, {
		style: "unit",
		unit: "kilometer",
		maximumFractionDigits: 2,
	}).format(radiusMeters / METERS_PER_KILOMETER);
}

/** The translation key for a Zone's kind, shown as Point or Polygon. */
export function zoneKindLabelKey(
	kind: ZoneKind,
): "zones.kind.point" | "zones.kind.polygon" {
	return kind === "POLYGON" ? "zones.kind.polygon" : "zones.kind.point";
}
