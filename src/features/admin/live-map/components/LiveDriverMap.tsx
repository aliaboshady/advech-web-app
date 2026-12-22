import {
	AdvancedMarker,
	APIProvider,
	Map as AppMap,
	InfoWindow,
	useMap,
} from "@vis.gl/react-google-maps";
import type { TFunction } from "i18next";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMapTheme } from "@/components/GoogleMaps/use-map-theme";
import { cn } from "@/lib/utils";
import {
	describePositionAge,
	driverDisplayName,
	type LocatedLiveDriver,
	type PositionAge,
} from "../live-map-position";

const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID;
const DEFAULT_CENTER = { lat: 30.0444, lng: 31.2357 };
const DEFAULT_ZOOM = 11;

type Props = {
	readonly drivers: readonly LocatedLiveDriver[];
	readonly now: Date;
	readonly className?: string;
};

export function formatAgeLabel(age: PositionAge, t: TFunction): string {
	switch (age.kind) {
		case "justNow":
			return t("admin.liveMap.age.justNow");
		case "seconds":
			return t("admin.liveMap.age.seconds", { count: age.count });
		case "minutes":
			return t("admin.liveMap.age.minutes", { count: age.count });
		case "hours":
			return t("admin.liveMap.age.hours", { count: age.count });
	}
}

function FitDriversBounds({
	drivers,
}: {
	readonly drivers: readonly LocatedLiveDriver[];
}) {
	const map = useMap();
	const hasFittedRef = useRef(false);

	useEffect(() => {
		if (!map || hasFittedRef.current || drivers.length === 0) {
			return;
		}
		hasFittedRef.current = true;
		if (drivers.length === 1) {
			const { lat, lng } = drivers[0].position;
			map.setCenter({ lat, lng });
			map.setZoom(14);
			return;
		}
		const bounds = new google.maps.LatLngBounds();
		for (const driver of drivers) {
			bounds.extend({ lat: driver.position.lat, lng: driver.position.lng });
		}
		map.fitBounds(bounds, 64);
	}, [drivers, map]);

	return null;
}

/** Interactive Google Map showing each located Driver with name, age, and stale status. */
export function LiveDriverMap({ drivers, now, className }: Props) {
	const { t } = useTranslation();
	const { colorScheme } = useMapTheme();
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const selectedDriver =
		drivers.find((driver) => driver.driverProfileId === selectedId) ?? null;

	return (
		<APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
			<div
				className={cn(
					"h-[560px] w-full overflow-hidden rounded-xl border border-border bg-card",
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
					<FitDriversBounds drivers={drivers} />
					{drivers.map((driver) => {
						const name = driverDisplayName(driver);
						const ageLabel = formatAgeLabel(
							describePositionAge(driver.position.observedAt, now),
							t,
						);
						return (
							<AdvancedMarker
								key={driver.driverProfileId}
								position={{
									lat: driver.position.lat,
									lng: driver.position.lng,
								}}
								title={`${name} · ${ageLabel}`}
								onClick={() => setSelectedId(driver.driverProfileId)}
							>
								<button
									type="button"
									className={cn(
										"flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-body-md font-medium shadow-md transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-ring",
										driver.isStale
											? "border-warning bg-warning-soft text-warning-soft-foreground"
											: "border-primary bg-card text-foreground",
									)}
								>
									<span
										aria-hidden="true"
										className={cn(
											"size-2 shrink-0 rounded-full",
											driver.isStale ? "bg-warning" : "bg-primary",
										)}
									/>
									<span className="max-w-36 truncate">{name}</span>
									<span className="text-label-caps text-muted-foreground tabular-nums">
										{ageLabel}
									</span>
								</button>
							</AdvancedMarker>
						);
					})}

					{selectedDriver && (
						<InfoWindow
							position={{
								lat: selectedDriver.position.lat,
								lng: selectedDriver.position.lng,
							}}
							onCloseClick={() => setSelectedId(null)}
						>
							<div className="min-w-48 space-y-1 p-1 text-foreground">
								<div className="flex items-center justify-between gap-2">
									<p className="text-body-md font-semibold">
										{driverDisplayName(selectedDriver)}
									</p>
									<span
										className={cn(
											"rounded-full px-2 py-0.5 text-label-caps",
											selectedDriver.isStale
												? "bg-warning-soft text-warning-soft-foreground"
												: "bg-primary/10 text-primary",
										)}
									>
										{selectedDriver.isStale
											? t("admin.liveMap.staleBadge")
											: t("admin.liveMap.liveBadge")}
									</span>
								</div>
								<p className="text-body-md text-muted-foreground tabular-nums">
									{formatAgeLabel(
										describePositionAge(
											selectedDriver.position.observedAt,
											now,
										),
										t,
									)}
								</p>
								{selectedDriver.position.accuracyM !== null && (
									<p className="text-body-md text-muted-foreground tabular-nums">
										{t("admin.liveMap.accuracy", {
											meters: Math.round(selectedDriver.position.accuracyM),
										})}
									</p>
								)}
							</div>
						</InfoWindow>
					)}
				</AppMap>
			</div>
		</APIProvider>
	);
}
