import { useTranslation } from "react-i18next";
import { ToggleChip } from "@/components/inputs/ToggleChip";
import { permissionPickerItems } from "../permission-picker-items";
import { Permission } from "../types";

type PermissionPickerProps = {
	readonly catalog: readonly Permission[];
	readonly selectedKeys: readonly string[];
	readonly onChange: (keys: string[]) => void;
};

function togglePermission(
	selectedKeys: readonly string[],
	key: string,
): string[] {
	if (selectedKeys.includes(key)) {
		return selectedKeys.filter((item) => item !== key);
	}
	return [...selectedKeys, key];
}

/** Chooses the Permissions a Role grants. Descriptions come from the catalog. */
export function PermissionPicker({
	catalog,
	selectedKeys,
	onChange,
}: PermissionPickerProps) {
	const { t } = useTranslation();
	const items = permissionPickerItems(catalog, selectedKeys);
	return (
		<fieldset className="@container/permissions min-w-0">
			<legend className="sr-only">{t("admin.roles.permissions")}</legend>
			<ul className="grid grid-cols-1 gap-2 @2xl/permissions:grid-cols-2">
				{items.map((item) => (
					<li key={item.key} className="flex min-w-0">
						<ToggleChip
							selected={selectedKeys.includes(item.key)}
							onClick={() => onChange(togglePermission(selectedKeys, item.key))}
							className="w-full items-start justify-start gap-3 rounded-md p-3 text-start [&>svg]:mt-0.5"
						>
							<span className="flex min-w-0 flex-col gap-1">
								<span className="break-all font-medium text-foreground">
									<bdi dir="ltr">{item.key}</bdi>
								</span>
								<span className="text-muted-foreground">
									{item.description || t("admin.roles.unknownPermission")}
								</span>
							</span>
						</ToggleChip>
					</li>
				))}
			</ul>
		</fieldset>
	);
}
