import { SearchIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { FilterField } from "@/components/FilterField";
import Dropdown from "@/components/inputs/Dropdown";
import TextInput from "@/components/inputs/TextInput";
import { Item } from "@/types";
import {
	ADMIN_STATE_ALL,
	ADMIN_STATES,
	AdminStateFilter,
} from "../admin-summary";
import { ADMIN_SEARCH_MAX_LENGTH } from "../build-admin-list-query";

const STATE_FILTERS: readonly AdminStateFilter[] = [
	ADMIN_STATE_ALL,
	...ADMIN_STATES,
];

const stateItems: Item[] = [
	{ value: ADMIN_STATE_ALL, label: "admin.admins.states.ALL" },
	...ADMIN_STATES.map((state) => ({
		value: state,
		label: `admin.admins.states.${state}`,
	})),
];

type AdminDirectoryFilterProps = {
	readonly search: string;
	readonly onSearchChange: (search: string) => void;
	readonly state: AdminStateFilter;
	readonly onStateChange: (state: AdminStateFilter) => void;
};

/** State filter and search for the Admin directory. */
export function AdminDirectoryFilter({
	search,
	onSearchChange,
	state,
	onStateChange,
}: AdminDirectoryFilterProps) {
	const { t } = useTranslation();
	const changeState = (value: string): void => {
		const next = STATE_FILTERS.find((known) => known === value);
		if (next) {
			onStateChange(next);
		}
	};
	return (
		<div className="grid w-full grid-cols-1 gap-stack @lg/pageLayout:grid-cols-4">
			<FilterField
				label={t("admin.admins.filters.search")}
				className="@lg/pageLayout:col-span-2"
			>
				<TextInput
					placeholder={t("admin.admins.search")}
					value={search}
					setValue={onSearchChange}
					maxLength={ADMIN_SEARCH_MAX_LENGTH}
					dir="auto"
					icon={<SearchIcon size={15} className="text-muted-foreground" />}
				/>
			</FilterField>
			<FilterField label={t("admin.admins.filters.state")}>
				<Dropdown
					items={stateItems}
					selected={state}
					setSelected={changeState}
					placeholder="admin.admins.states.ALL"
					className="w-full text-sm"
				/>
			</FilterField>
		</div>
	);
}
