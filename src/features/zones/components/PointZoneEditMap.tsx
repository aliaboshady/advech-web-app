import {
	APIProvider,
	Map as AppMap,
	type MapMouseEvent,
} from "@vis.gl/react-google-maps";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { Place } from "@/components/GoogleMaps/GoogleMaps";
import { SearchBox } from "@/components/GoogleMaps/SearchBox";
import { SearchController } from "@/components/GoogleMaps/SearchController";
import { useMapTheme } from "@/components/GoogleMaps/use-map-theme";
import { cn } from "@/lib/utils";
import { zoneBounds } from "../zone-edit";
import { DraftPointMarker } from "./DraftPointMarker";
import { isFromMapControl } from "./RadiusMetersInput";

const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID;

type Props = {
	/** The Zone's name, as the pin's label. */
	name: string;
	lat: number;
	lng: number;
	radiusMeters: number;
	onMove: (position: google.maps.LatLngLiteral) => void;
	onRadiusChange: (radiusMeters: number) => void;
	/** Holds the Zone still, e.g. while it is being saved. */
	disabled: boolean;
	/** Overrides the frame (height, border, radius). */
	className?: string;
};

/**
 * Redraws one Point Zone: drag its pin, click the map or a place on it, or mark
 * a search result.
 */
export function PointZoneEditMap({
	name,
	lat,
	lng,
	radiusMeters,
	onMove,
	onRadiusChange,
	disabled,
	className,
}: Props) {
	const { t } = useTranslation();
	const { colorScheme, overlayColor } = useMapTheme();
	const [focusedPlace, setFocusedPlace] = useState<Place | null>(null);

	const movePin = (position: google.maps.LatLngLiteral): void => {
		if (!disabled) {
			onMove(position);
		}
	};

	const handleMapClick = (event: MapMouseEvent): void => {
		if (isFromMapControl(event.domEvent?.target)) {
			return;
		}
		const { placeId, latLng } = event.detail;
		if (placeId) {
			// Stop Google's own info window for the clicked place.
			event.stop();
		}
		if (latLng) {
			movePin(latLng);
		}
	};

	return (
		<APIProvider
			apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
			libraries={["places"]}
		>
			<div
				className={cn(
					"@container/map relative h-100 w-full overflow-hidden rounded-lg border border-border",
					className,
				)}
			>
				<div className="absolute inset-s-3 inset-e-3 top-3 z-20 @md/map:w-fit">
					<SearchBox
						onSelect={setFocusedPlace}
						onMark={(place) => {
							setFocusedPlace(place);
							movePin({ lat: place.lat, lng: place.lng });
						}}
						placeholder={t("campaigns.targeting.zoneSearch")}
						hint={t("zones.edit.map.searchHint")}
						markLabel={t("zones.edit.map.markResult")}
					/>
				</div>
				<AppMap
					key={colorScheme}
					defaultBounds={zoneBounds({
						type: "Point",
						coordinates: [lng, lat],
						radiusMeters,
					})}
					mapId={MAP_ID}
					colorScheme={colorScheme}
					className="h-full w-full"
					onClick={handleMapClick}
					disableDoubleClickZoom
					disableDefaultUI
					zoomControl
				>
					<SearchController place={focusedPlace} />
					<DraftPointMarker
						point={{ id: "zone", name, lat, lng, radiusMeters }}
						isHighlighted={false}
						overlayColor={overlayColor}
						onRadiusChange={onRadiusChange}
						onMove={disabled ? undefined : movePin}
						disabled={disabled}
					/>
				</AppMap>
			</div>
		</APIProvider>
	);
}
