import { useTranslation } from "react-i18next";
import { ToggleTile } from "@/components/inputs/ToggleTile";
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
						<ToggleTile
							selected={selectedKeys.includes(item.key)}
							onClick={() => onChange(togglePermission(selectedKeys, item.key))}
							title={
								<bdi dir="ltr" className="break-all">
									{item.key}
								</bdi>
							}
							description={
								item.description || t("admin.roles.unknownPermission")
							}
						/>
					</li>
				))}
			</ul>
		</fieldset>
	);
}
