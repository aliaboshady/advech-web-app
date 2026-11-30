/** GeoJSON Point: `[longitude, latitude]` plus `radiusMeters`. */
export type PointZoneGeometry = {
	type: "Point";
	coordinates: [number, number];
	radiusMeters: number;
};

/** GeoJSON Polygon: one closed ring of `[longitude, latitude]` positions. */
export type PolygonZoneGeometry = {
	type: "Polygon";
	coordinates: [Array<[number, number]>];
};

export type ZoneGeometry = PointZoneGeometry | PolygonZoneGeometry;

/** `CIRCLE` for a Point Zone, `POLYGON` for a Polygon Zone; it follows the geometry. */
export type ZoneKind = "CIRCLE" | "POLYGON";

/** A Zone from the Advertiser's library, as the backend returns it. */
export type Zone = {
	id: string;
	name: string;
	kind: ZoneKind;
	geometry: ZoneGeometry;
	createdAt: string;
	updatedAt: string;
};

/** Just enough of a Zone to name it and act on it. */
export type ZoneRef = Pick<Zone, "id" | "name">;

export type CreatePointZonePayload = {
	name: string;
	geometry: PointZoneGeometry;
};

/** The `PATCH zones/:id` body: only what changed. */
export type UpdateZonePayload = {
	name?: string;
	/** Only a Point Zone is redrawn on the web. */
	geometry?: PointZoneGeometry;
};
