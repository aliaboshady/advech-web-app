import {
	AdvancedMarker,
	APIProvider,
	Map as AppMap,
	Polygon,
} from "@vis.gl/react-google-maps";
import { useMapTheme } from "@/components/GoogleMaps/use-map-theme";
import { ZoneGeometry } from "../types";
import { zoneBounds } from "../zone-edit";
import { ZonePinIcon, ZoneRadiusCircle } from "./ZonePointShape";

const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID;

type Props = {
	geometry: ZoneGeometry;
	/** The Zone's name, as the pin's tooltip. */
	name: string;
};

/** A saved Zone drawn on the map, fitted to the view. Nothing can be edited. */
export function ZoneShapeMap({ geometry, name }: Props) {
	const { colorScheme, overlayColor } = useMapTheme();

	const shape = () => {
		if (geometry.type === "Polygon") {
			return (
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
			);
		}
		const [lng, lat] = geometry.coordinates;
		return (
			<>
				<AdvancedMarker position={{ lat, lng }} title={name} clickable={false}>
					<ZonePinIcon overlayColor={overlayColor} />
				</AdvancedMarker>
				<ZoneRadiusCircle
					center={{ lat, lng }}
					radiusMeters={geometry.radiusMeters}
					overlayColor={overlayColor}
				/>
			</>
		);
	};

	return (
		<APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
			<div className="h-100 w-full overflow-hidden rounded-lg border border-border">
				<AppMap
					key={colorScheme}
					defaultBounds={zoneBounds(geometry)}
					mapId={MAP_ID}
					colorScheme={colorScheme}
					className="h-full w-full"
					disableDefaultUI
					zoomControl
				>
					{shape()}
				</AppMap>
			</div>
		</APIProvider>
	);
}
