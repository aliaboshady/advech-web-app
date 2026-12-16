import { Link } from "@tanstack/react-router";
import { PencilIcon, SearchIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FilterField } from "@/components/FilterField";
import TextInput from "@/components/inputs/TextInput";
import { LoadErrorState } from "@/components/LoadErrorState";
import NoDataFound from "@/components/NoDataFound";
import { PageLayout } from "@/components/PageLayout";
import DataTable, { Column } from "@/components/Table/DataTable";
import { DropdownAction } from "@/components/Table/DropdownActions";
import { TableCard, TableCardToolbar } from "@/components/TableCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isNotApproved } from "@/features/onboarding/onboarding-errors";
import { useListSearch } from "@/hooks/useListSearch";
import { useUrlText } from "@/hooks/useUrlText";
import { resolveErrorMessage } from "@/lib/error-messages";
import { ErrorResponse } from "@/types";
import {
	DeleteZoneDialog,
	DeleteZoneDialogProps,
} from "../components/DeleteZoneDialog";
import { parseZoneLibrarySearch } from "../list-search";
import { Zone } from "../types";
import {
	formatZoneRadius,
	zoneKindLabelKey,
	zonesMatchingName,
} from "../zone-library";

type Props = {
	/** The whole library, ordered by name. */
	zones: Zone[];
	/** Why the library could not be loaded, if it could not. */
	loadError: ErrorResponse | null;
	/** Loads the library again, e.g. after a Zone turned out to be gone already. */
	reload: () => void;
};

function formatUpdatedAt(updatedAt: string, language: string): string {
	const parsed = new Date(updatedAt);
	if (Number.isNaN(parsed.getTime())) {
		return updatedAt;
	}
	return new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(
		parsed,
	);
}

/** The Advertiser's Zone library: every Zone they own, searchable by name. */
export function ZoneLibraryPage({ zones, loadError, reload }: Props) {
	const { t, i18n } = useTranslation();
	const url = useListSearch("/zones", parseZoneLibrarySearch);
	const [search, setSearch] = useUrlText(url.search.q ?? "", (q) =>
		url.write({ q: q || undefined }, { replace: true }),
	);
	const [deletedIds, setDeletedIds] = useState<ReadonlySet<string>>(new Set());
	const remainingZones = zones.filter((zone) => !deletedIds.has(zone.id));
	const visibleZones = zonesMatchingName(remainingZones, search);

	const deleteProps: Omit<DeleteZoneDialogProps, "open" | "setOpen" | "item"> =
		{
			onDeleted: (zone) =>
				setDeletedIds((previous) => new Set(previous).add(zone.id)),
			onNotFound: reload,
		};
	const rowActions: DropdownAction<Zone>[] = [
		{
			label: t("common.edit"),
			icon: <PencilIcon />,
			href: (zone) => `/zones/${zone?.id}`,
		},
		{
			label: t("common.delete"),
			icon: <TrashIcon className="text-destructive" />,
			dialog: DeleteZoneDialog,
			props: deleteProps,
		},
	];

	const columns: Column[] = [
		{
			header: () => t("zones.library.name"),
			value: (zone: Zone) => (
				<Link
					to="/zones/$id"
					params={{ id: zone.id }}
					className="underline underline-offset-4 hover:text-muted-foreground"
				>
					{zone.name}
				</Link>
			),
		},
		{
			header: () => t("zones.library.kind"),
			value: (zone: Zone) => (
				<Badge variant="secondary">{t(zoneKindLabelKey(zone.kind))}</Badge>
			),
		},
		{
			header: () => t("zones.library.radius"),
			value: (zone: Zone) =>
				zone.geometry.type === "Point"
					? formatZoneRadius(zone.geometry.radiusMeters, i18n.language)
					: "—",
		},
		{
			header: () => t("zones.library.updatedAt"),
			value: (zone: Zone) => formatUpdatedAt(zone.updatedAt, i18n.language),
		},
	];

	const openCampaigns = (
		<Button asChild magnetic>
			<Link to="/campaigns">{t("zones.library.empty.action")}</Link>
		</Button>
	);

	const layout = (children: React.ReactNode) => (
		<PageLayout
			title={t("sidebar.zones")}
			description={t("zones.library.description")}
		>
			{children}
		</PageLayout>
	);

	// Not approved yet is a state to explain, not an error to retry.
	if (loadError && isNotApproved(loadError)) {
		return layout(
			<TableCard>
				<NoDataFound
					title={t("zones.library.notApproved.title")}
					description={t("zones.library.notApproved.description")}
				/>
			</TableCard>,
		);
	}
	if (loadError) {
		return layout(
			<TableCard>
				<LoadErrorState
					description={resolveErrorMessage(loadError, i18n.language)}
				/>
			</TableCard>,
		);
	}

	return layout(
		<TableCard>
			<TableCardToolbar>
				<FilterField
					label={t("zones.library.filters.search")}
					className="w-full @lg/pageLayout:w-1/2"
				>
					<TextInput
						placeholder={t("zones.library.search")}
						value={search}
						setValue={setSearch}
						icon={<SearchIcon size={15} className="text-muted-foreground" />}
					/>
				</FilterField>
			</TableCardToolbar>
			<DataTable
				className="rounded-none border-0"
				items={visibleZones}
				columns={columns}
				dropdownActions={rowActions}
				emptyState={
					remainingZones.length === 0 ? (
						<NoDataFound
							title={t("zones.library.empty.title")}
							description={t("zones.library.empty.description")}
							action={openCampaigns}
						/>
					) : (
						<NoDataFound
							title={t("zones.library.noMatch.title")}
							description={t("zones.library.noMatch.description")}
						/>
					)
				}
			/>
		</TableCard>,
	);
}
