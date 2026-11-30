import { Circle } from "@vis.gl/react-google-maps";
import { MapPinIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

type PinProps = {
	overlayColor: string;
	isHighlighted?: boolean;
};

/** The pin at the centre of a Point Zone. */
export function ZonePinIcon({ overlayColor, isHighlighted }: PinProps) {
	return (
		<MapPinIcon
			aria-hidden
			className={twMerge(
				"text-white drop-shadow-md transition-all duration-150",
				isHighlighted ? "size-11" : "size-8",
			)}
			style={{ fill: overlayColor }}
			strokeWidth={2.5}
		/>
	);
}

type CircleProps = PinProps & {
	center: google.maps.LatLngLiteral;
	radiusMeters: number;
};

/** The ground a Point Zone covers. */
export function ZoneRadiusCircle({
	center,
	radiusMeters,
	overlayColor,
	isHighlighted,
}: CircleProps) {
	return (
		<Circle
			center={center}
			radius={radiusMeters}
			fillColor={overlayColor}
			fillOpacity={isHighlighted ? 0.4 : 0.2}
			strokeColor={overlayColor}
			strokeOpacity={isHighlighted ? 1 : 0.8}
			strokeWeight={isHighlighted ? 3 : 2}
		/>
	);
}
