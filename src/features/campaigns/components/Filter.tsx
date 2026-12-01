import { SearchIcon } from "lucide-react";
import { DateRange } from "react-day-picker";
import { useTranslation } from "react-i18next";
import { FilterField } from "@/components/FilterField";
import { DatePicker } from "@/components/inputs/DatePicker";
import Dropdown from "@/components/inputs/Dropdown";
import TextInput from "@/components/inputs/TextInput";
import { CampaignStatus, campaignStatusItems } from "../types";

type Props = {
	search: string;
	setSearch: (val: string) => void;
	date?: DateRange;
	setDate: (val: DateRange) => void;
	statuses: CampaignStatus[];
	setStatuses: (val: CampaignStatus[]) => void;
};

const Filter = ({
	search,
	setSearch,
	date,
	setDate,
	statuses,
	setStatuses,
}: Props) => {
	const { t } = useTranslation();

	return (
		<div className="grid w-full grid-cols-1 gap-stack @lg/pageLayout:grid-cols-4">
			<FilterField
				label={t("campaigns.list.filters.search")}
				className="@lg/pageLayout:col-span-2"
			>
				<TextInput
					placeholder={t("campaigns.list.search")}
					value={search}
					setValue={setSearch}
					icon={<SearchIcon size={15} className="text-muted-foreground" />}
				/>
			</FilterField>

			<FilterField label={t("campaigns.list.filters.flight")}>
				<DatePicker
					mode="range"
					localTime
					date={date ?? { from: undefined }}
					setDate={setDate}
					placeholder="campaigns.list.anyDates"
					className="w-full text-sm"
				/>
			</FilterField>

			<FilterField label={t("campaigns.list.filters.status")}>
				<Dropdown
					items={campaignStatusItems}
					selected={statuses}
					placeholder="campaigns.table.statusPlaceholder"
					setSelected={setStatuses as (val: string[]) => void}
					multiSelect
					// Muted like the other filters' placeholders until picked.
					className={`w-full text-sm ${statuses.length ? "" : "text-muted-foreground"}`}
				/>
			</FilterField>
		</div>
	);
};

export default Filter;
