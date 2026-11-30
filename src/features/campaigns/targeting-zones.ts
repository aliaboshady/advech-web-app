import { ZoneRef } from "@/features/zones/types";

/** A Zone as the Targeting step's pickers hold it. */
export type ZoneOption = ZoneRef;

function sortedByName(zones: ZoneOption[]): ZoneOption[] {
	return zones.sort((left, right) => left.name.localeCompare(right.name));
}

/**
 * The pickers' options: the library, plus any Zone the Campaign saved that the
 * library did not return.
 */
export function mergeZoneOptions(
	library: readonly ZoneOption[],
	saved: readonly ZoneOption[],
): ZoneOption[] {
	const byId = new Map<string, ZoneOption>();
	for (const { id, name } of [...saved, ...library]) {
		byId.set(id, { id, name });
	}
	return sortedByName([...byId.values()]);
}

export function renameZoneOption(
	zones: readonly ZoneOption[],
	renamed: ZoneOption,
): ZoneOption[] {
	return sortedByName(
		zones.map((zone) => (zone.id === renamed.id ? renamed : zone)),
	);
}

export function withoutZone(
	zones: readonly ZoneOption[],
	zoneId: string,
): ZoneOption[] {
	return zones.filter((zone) => zone.id !== zoneId);
}

export function withoutZoneId(
	zoneIds: readonly string[],
	zoneId: string,
): string[] {
	return zoneIds.filter((id) => id !== zoneId);
}
