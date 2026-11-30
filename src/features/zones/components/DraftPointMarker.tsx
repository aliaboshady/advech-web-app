import { AdvancedMarker } from "@vis.gl/react-google-maps";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { twMerge } from "tailwind-merge";
import { DraftPoint, draftPointLabel } from "../draft-point";
import { MAP_CONTROL_ATTRIBUTE, RadiusMetersInput } from "./RadiusMetersInput";
import { ZonePinIcon, ZoneRadiusCircle } from "./ZonePointShape";

const HIGHLIGHTED_Z_INDEX = 1000;

type Props = {
	point: DraftPoint;
	isHighlighted: boolean;
	overlayColor: string;
	onRadiusChange: (radiusMeters: number) => void;
	/** Given, clicking the pin removes the point. */
	onRemove?: () => void;
	/** Given, the pin can be dragged to a new position. */
	onMove?: (position: google.maps.LatLngLiteral) => void;
	disabled?: boolean;
};

/**
 * A point and its radius circle. Hovering or focusing the pin shows its radius
 * input. The pin removes the point when clicked, or moves it when dragged.
 */
export function DraftPointMarker({
	point,
	isHighlighted,
	overlayColor,
	onRadiusChange,
	onRemove,
	onMove,
	disabled,
}: Props) {
	const { t } = useTranslation();
	const [isHovered, setIsHovered] = useState(false);
	const [hasFocus, setHasFocus] = useState(false);
	const isPanelOpen = isHovered || hasFocus;
	const label = draftPointLabel(point);
	// A new object on each render would snap the pin back in the middle of a drag.
	const position = useMemo(
		() => ({ lat: point.lat, lng: point.lng }),
		[point.lat, point.lng],
	);
	return (
		<>
			<AdvancedMarker
				position={position}
				title={label}
				zIndex={isPanelOpen || isHighlighted ? HIGHLIGHTED_Z_INDEX : undefined}
				// A clickable marker lets Google move focus between markers, which
				// pulls focus out of the radius input. The content handles its own
				// pointer events instead.
				clickable={false}
				draggable={Boolean(onMove)}
				onDragEnd={(event) => {
					if (event.latLng) {
						onMove?.(event.latLng.toJSON());
					}
				}}
			>
				<div
					role="group"
					aria-label={label}
					className="pointer-events-auto relative flex flex-col items-center"
					{...{ [MAP_CONTROL_ATTRIBUTE]: "" }}
					onMouseEnter={() => setIsHovered(true)}
					onMouseLeave={() => setIsHovered(false)}
					onFocus={() => setHasFocus(true)}
					onBlur={(event) => {
						if (!event.currentTarget.contains(event.relatedTarget)) {
							setHasFocus(false);
						}
					}}
				>
					{/* The bottom padding bridges the pin and the panel, so moving
					    the pointer up to the panel keeps the hover. */}
					<div
						className={twMerge(
							"absolute bottom-full pb-1 transition-opacity duration-150",
							isPanelOpen
								? "pointer-events-auto opacity-100"
								: "pointer-events-none opacity-0",
						)}
					>
						{/* biome-ignore lint/a11y/noStaticElementInteractions: nothing to operate here; it only keeps a press on the panel from dragging the pin */}
						<div
							className="rounded-md border border-border bg-card p-2 text-card-foreground shadow-md"
							onPointerDown={(event) => event.stopPropagation()}
							onMouseDown={(event) => event.stopPropagation()}
						>
							<RadiusMetersInput
								label={t("campaigns.targeting.radiusFor", { place: label })}
								radiusMeters={point.radiusMeters}
								onRadiusChange={onRadiusChange}
								disabled={disabled}
							/>
						</div>
					</div>
					<button
						type="button"
						aria-label={t(
							onRemove
								? "campaigns.targeting.removePoint"
								: "zones.edit.map.movePin",
							{ place: label },
						)}
						className={twMerge(
							"border-0 bg-transparent p-0",
							onRemove && "cursor-pointer",
							onMove && "cursor-grab active:cursor-grabbing",
						)}
						onClick={(event) => {
							event.stopPropagation();
							onRemove?.();
						}}
					>
						<ZonePinIcon
							overlayColor={overlayColor}
							isHighlighted={isHighlighted}
						/>
					</button>
				</div>
			</AdvancedMarker>
			<ZoneRadiusCircle
				center={position}
				radiusMeters={point.radiusMeters}
				overlayColor={overlayColor}
				isHighlighted={isHighlighted}
			/>
		</>
	);
}
