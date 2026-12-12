import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LoadErrorState } from "@/components/LoadErrorState";
import NoDataFound from "@/components/NoDataFound";
import { PageLayout } from "@/components/PageLayout";
import { TableCard } from "@/components/TableCard";
import { Button } from "@/components/ui/button";
import { isNotApproved } from "@/features/onboarding/onboarding-errors";
import { resolveErrorMessage } from "@/lib/error-messages";
import { lastListSearch } from "@/lib/last-list-search";
import { ErrorResponse } from "@/types";
import { ZoneEditor } from "../components/ZoneEditor";
import { Zone } from "../types";

type Props = {
	/** The Zone to edit; null when it could not be loaded. */
	zone: Zone | null;
	loadError: ErrorResponse | null;
};

/** One Zone from the library: see it on the map, rename it or delete it. */
export function ZoneEditPage({ zone, loadError }: Props) {
	const { t, i18n } = useTranslation();

	if (zone) {
		return <ZoneEditor key={zone.id} zone={zone} />;
	}

	const backToZones = (
		<Button asChild variant="secondary">
			<Link to="/zones" search={lastListSearch("/zones")}>
				{t("zones.edit.backToZones")}
			</Link>
		</Button>
	);

	const state = () => {
		if (loadError?.code === "ZONE_NOT_FOUND") {
			return (
				<NoDataFound
					title={t("zones.edit.notFound.title")}
					description={t("zones.edit.notFound.description")}
					action={backToZones}
				/>
			);
		}
		if (loadError && isNotApproved(loadError)) {
			return (
				<NoDataFound
					title={t("zones.library.notApproved.title")}
					description={t("zones.library.notApproved.description")}
				/>
			);
		}
		return (
			<LoadErrorState
				description={
					loadError
						? resolveErrorMessage(loadError, i18n.language)
						: t("common.noDataDescription")
				}
				action={backToZones}
			/>
		);
	};

	return (
		<PageLayout title={t("sidebar.zones")}>
			<TableCard>{state()}</TableCard>
		</PageLayout>
	);
}
