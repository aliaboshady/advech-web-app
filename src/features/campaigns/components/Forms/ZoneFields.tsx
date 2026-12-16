import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ToggleChip } from "@/components/inputs/ToggleChip";
import { Button } from "@/components/ui/button";
import { createZone } from "@/features/zones/api/create-zone";
import { PointZoneMap } from "@/features/zones/components/PointZoneMap";
import { ZoneManageMenu } from "@/features/zones/components/ZoneManageMenu";
import {
	DraftPoint,
	removeDraftPoint,
	toCreatePointZonePayload,
} from "@/features/zones/draft-point";
import { CreatePointZonePayload, Zone } from "@/features/zones/types";
import useRequest from "@/hooks/useRequest";
import { BackendResponse } from "@/types";
import { ZoneOption } from "../../targeting-zones";
import { idsWithoutContradiction, optionsForSide } from "../../zone-role";
import { FieldMessage } from "./FieldMessage";
import { FormField } from "./FormField";

type Props = {
	campaignId: string;
	zones: ZoneOption[];
	inclusionZoneIds: string[];
	exclusionZoneIds: string[];
	readOnly: boolean;
	inclusionError: string;
	exclusionError: string;
	/** Cross-field Zone error (e.g. a Zone on both sides), shown under the pickers. */
	zonesError: string;
	onInclusionChange: (zoneIds: string[]) => void;
	onExclusionChange: (zoneIds: string[]) => void;
	onZoneCreated: (zone: ZoneOption) => void;
	onZoneRenamed: (zone: ZoneOption) => void;
	onZoneDeleted: (zone: ZoneOption) => void;
};

/**
 * The Zones card of the Targeting step: the map on top, where dropped points
 * (each with its own radius) are saved as Point Zones, then the Zone library
 * as chips to include or exclude, with actions on the saved Zones. A Zone is
 * never on both sides.
 */
export function ZoneFields({
	campaignId,
	zones,
	inclusionZoneIds,
	exclusionZoneIds,
	readOnly,
	inclusionError,
	exclusionError,
	zonesError,
	onInclusionChange,
	onExclusionChange,
	onZoneCreated,
	onZoneRenamed,
	onZoneDeleted,
}: Props) {
	const { t } = useTranslation();
	const [points, setPoints] = useState<DraftPoint[]>([]);
	const [isSaving, setIsSaving] = useState(false);
	const [isSaved, setIsSaved] = useState(false);
	const { request: requestCreate } = useRequest<
		CreatePointZonePayload,
		BackendResponse<Zone>
	>(createZone);
	// One Zone per point, in order. A point leaves the list once its Zone is
	// saved; the first failure stops, keeping it and the rest to retry.
	const saveZones = async (): Promise<void> => {
		setIsSaved(false);
		setIsSaving(true);
		try {
			for (const point of points) {
				const response = await requestCreate(toCreatePointZonePayload(point));
				if (!response.data) {
					return;
				}
				onZoneCreated({ id: response.data.id, name: response.data.name });
				setPoints((current) => removeDraftPoint(current, point.id));
			}
			setIsSaved(true);
		} catch {
			// useRequest has already shown the error.
		} finally {
			setIsSaving(false);
		}
	};
	const toggle = (
		selected: string[],
		otherSide: string[],
		zoneId: string,
		onChange: (zoneIds: string[]) => void,
	): void => {
		const next = selected.includes(zoneId)
			? selected.filter((id) => id !== zoneId)
			: [...selected, zoneId];
		onChange(idsWithoutContradiction(next, otherSide));
	};
	return (
		<section className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
			{readOnly ? null : (
				<PointZoneMap
					points={points}
					setPoints={setPoints}
					className="h-110 rounded-none border-0 border-b"
				/>
			)}
			<div className="flex flex-col gap-stack p-5">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div className="flex min-w-0 flex-col gap-1">
						<h2 className="flex items-center gap-2 text-headline-md">
							<MapPin
								aria-hidden="true"
								className="size-5 text-muted-foreground"
							/>
							{t("campaigns.targeting.zones")}
						</h2>
						<p className="max-w-xl text-body-md text-muted-foreground">
							{readOnly
								? t("campaigns.targeting.sections.zonesDescription")
								: t("campaigns.targeting.zonePointHint")}
						</p>
					</div>
					{readOnly ? null : (
						<Button
							type="button"
							variant="secondary"
							loading={isSaving}
							success={isSaved}
							disabled={points.length === 0}
							onClick={() => {
								void saveZones();
							}}
						>
							{t("campaigns.targeting.saveZones", { count: points.length })}
						</Button>
					)}
				</div>
				<ZoneChips
					label={t("campaigns.targeting.inclusionZones")}
					zones={optionsForSide(zones, inclusionZoneIds, exclusionZoneIds)}
					selected={inclusionZoneIds}
					readOnly={readOnly}
					error={inclusionError}
					onToggle={(zoneId) =>
						toggle(
							inclusionZoneIds,
							exclusionZoneIds,
							zoneId,
							onInclusionChange,
						)
					}
				/>
				<ZoneChips
					label={t("campaigns.targeting.exclusionZones")}
					zones={optionsForSide(zones, exclusionZoneIds, inclusionZoneIds)}
					selected={exclusionZoneIds}
					readOnly={readOnly}
					error={exclusionError}
					onToggle={(zoneId) =>
						toggle(
							exclusionZoneIds,
							inclusionZoneIds,
							zoneId,
							onExclusionChange,
						)
					}
				/>
				{zonesError ? <FieldMessage message={zonesError} /> : null}
				{readOnly ? null : (
					<div className="flex flex-wrap items-center gap-stack">
						<ZoneManageMenu
							zones={zones}
							currentCampaignId={campaignId}
							onRenamed={onZoneRenamed}
							onRemoved={onZoneDeleted}
						/>
						<Link
							to="/zones"
							className="text-body-md underline underline-offset-4 hover:text-muted-foreground"
						>
							{t("campaigns.targeting.manageZones.library")}
						</Link>
					</div>
				)}
			</div>
		</section>
	);
}

type ZoneChipsProps = {
	label: string;
	zones: ZoneOption[];
	selected: string[];
	readOnly: boolean;
	error: string;
	onToggle: (zoneId: string) => void;
};

function ZoneChips({
	label,
	zones,
	selected,
	readOnly,
	error,
	onToggle,
}: ZoneChipsProps) {
	const { t } = useTranslation();
	return (
		<FormField caps label={label} error={error}>
			{zones.length === 0 ? (
				<p className="text-body-md text-muted-foreground">
					{t("campaigns.targeting.noZonesYet")}
				</p>
			) : (
				<div className="flex flex-wrap gap-2">
					{zones.map((zone) => (
						<ToggleChip
							key={zone.id}
							selected={selected.includes(zone.id)}
							disabled={readOnly}
							onClick={() => onToggle(zone.id)}
						>
							{zone.name}
						</ToggleChip>
					))}
				</div>
			)}
		</FormField>
	);
}
