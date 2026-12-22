import {
	AdvancedMarker,
	APIProvider,
	Map as AppMap,
	useMap,
} from "@vis.gl/react-google-maps";
import { useEffect } from "react";
import { useMapTheme } from "@/components/GoogleMaps/use-map-theme";
import { cn } from "@/lib/utils";
import type { DrawableSegment } from "../past-routes-logic";

const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID;
const DEFAULT_CENTER = { lat: 30.0444, lng: 31.2357 };
const DEFAULT_ZOOM = 11;

const SESSION_COLORS = [
	"#ea580c",
	"#2563eb",
	"#16a34a",
	"#9333ea",
	"#0891b2",
	"#ca8a04",
] as const;

export function sessionStrokeColor(sessionIndex: number): string {
	return SESSION_COLORS[sessionIndex % SESSION_COLORS.length];
}

type Props = {
	readonly segments: readonly DrawableSegment[];
	readonly className?: string;
};

/**
 * Draws each segment as its own google.maps.Polyline so gaps (> 2 min apart)
 * are rendered as gaps, never connected by a straight line.
 */
function RoutePolylines({
	segments,
}: {
	readonly segments: readonly DrawableSegment[];
}) {
	const map = useMap();

	useEffect(() => {
		if (!map) return;

		const polylines: google.maps.Polyline[] = [];
		const bounds = new google.maps.LatLngBounds();
		let pointCount = 0;

		for (const segment of segments) {
			const path = segment.points.map((pt) => ({ lat: pt.lat, lng: pt.lng }));
			for (const pt of path) {
				bounds.extend(pt);
				pointCount += 1;
			}
			if (path.length >= 2) {
				const polyline = new google.maps.Polyline({
					path,
					map,
					strokeColor: sessionStrokeColor(segment.sessionIndex),
					strokeOpacity: 0.9,
					strokeWeight: 4,
					geodesic: true,
				});
				polylines.push(polyline);
			}
		}

		if (pointCount === 1) {
			const only = segments[0]?.points[0];
			if (only) {
				map.setCenter({ lat: only.lat, lng: only.lng });
				map.setZoom(15);
			}
		} else if (pointCount > 1) {
			map.fitBounds(bounds, 64);
		}

		return () => {
			for (const polyline of polylines) {
				polyline.setMap(null);
			}
		};
	}, [map, segments]);

	return null;
}

/** Interactive Google Map rendering segmented past routes with gaps preserved. */
export function PastRouteMap({ segments, className }: Props) {
	const { colorScheme } = useMapTheme();

	return (
		<APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
			<div
				className={cn(
					"h-[520px] w-full overflow-hidden rounded-xl border border-border bg-card",
					className,
				)}
			>
				<AppMap
					key={colorScheme}
					defaultCenter={DEFAULT_CENTER}
					defaultZoom={DEFAULT_ZOOM}
					mapId={MAP_ID}
					colorScheme={colorScheme}
					className="h-full w-full"
					disableDefaultUI
					zoomControl
				>
					<RoutePolylines segments={segments} />
					{segments.map((segment) => {
						const start = segment.points[0];
						if (!start) return null;
						const color = sessionStrokeColor(segment.sessionIndex);
						return (
							<AdvancedMarker
								key={`${segment.key}-start`}
								position={{ lat: start.lat, lng: start.lng }}
							>
								<span
									aria-hidden="true"
									className="block size-3 rounded-full border-2 border-white shadow"
									style={{ backgroundColor: color }}
								/>
							</AdvancedMarker>
						);
					})}
				</AppMap>
			</div>
		</APIProvider>
	);
}
