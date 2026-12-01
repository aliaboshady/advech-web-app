import { APIProvider, Map as AppMap, Polygon } from "@vis.gl/react-google-maps";
import { useMapTheme } from "@/components/GoogleMaps/use-map-theme";
import { cn } from "@/lib/utils";
import { PolygonZoneGeometry } from "../types";
import { zoneBounds } from "../zone-edit";

const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID;

type Props = {
	geometry: PolygonZoneGeometry;
	/** Overrides the frame (height, border, radius). */
	className?: string;
};

/** A Polygon Zone drawn on the map, fitted to the view. Nothing can be edited. */
export function ZoneShapeMap({ geometry, className }: Props) {
	const { colorScheme, overlayColor } = useMapTheme();

	return (
		<APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
			<div
				className={cn(
					"h-100 w-full overflow-hidden rounded-lg border border-border",
					className,
				)}
			>
				<AppMap
					key={colorScheme}
					defaultBounds={zoneBounds(geometry)}
					mapId={MAP_ID}
					colorScheme={colorScheme}
					className="h-full w-full"
					disableDefaultUI
					zoomControl
				>
					<Polygon
						paths={geometry.coordinates[0].map(([lng, lat]) => ({ lat, lng }))}
						editable={false}
						draggable={false}
						clickable={false}
						fillColor={overlayColor}
						fillOpacity={0.1}
						strokeColor={overlayColor}
						strokeWeight={2}
					/>
				</AppMap>
			</div>
		</APIProvider>
	);
}
