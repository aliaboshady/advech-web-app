import { ChevronDown } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { permissionCopyId } from "../permission-copy";
import {
	groupPermissions,
	groupState,
	PermissionGroup,
	toggleGroup,
	togglePermission,
} from "../permission-groups";
import { Permission } from "../types";

type PermissionPickerProps = {
	readonly catalog: readonly Permission[];
	readonly selectedKeys: readonly string[];
	readonly onChange: (keys: string[]) => void;
};

/** Chooses the Permissions a Role grants, under collapsible groups. */
export function PermissionPicker({
	catalog,
	selectedKeys,
	onChange,
}: PermissionPickerProps) {
	const { t } = useTranslation();
	return (
		<fieldset className="min-w-0">
			<legend className="sr-only">{t("admin.roles.permissions")}</legend>
			{groupPermissions(catalog, selectedKeys).map((group) => (
				<PermissionSection
					key={group.id}
					group={group}
					selectedKeys={selectedKeys}
					onChange={onChange}
				/>
			))}
		</fieldset>
	);
}

type PermissionSectionProps = {
	readonly group: PermissionGroup;
	readonly selectedKeys: readonly string[];
	readonly onChange: (keys: string[]) => void;
};

function PermissionSection({
	group,
	selectedKeys,
	onChange,
}: PermissionSectionProps) {
	const { t } = useTranslation();
	const name = t(`admin.roles.group.${group.id}`);
	return (
		<Collapsible defaultOpen className="border-t border-border">
			<div className="flex items-center gap-3 px-4 py-3 md:px-6">
				<Checkbox
					aria-label={t("admin.roles.selectGroup", { name })}
					checked={groupState(group.items, selectedKeys)}
					onCheckedChange={() =>
						onChange(toggleGroup(selectedKeys, group.items))
					}
				/>
				<h3 className="flex min-w-0 flex-1">
					<CollapsibleTrigger className="group flex min-w-0 flex-1 items-center gap-2 rounded-sm text-start text-body-lg font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
						<ChevronDown
							aria-hidden="true"
							className="size-4 shrink-0 transition-transform group-data-[state=closed]:-rotate-90 rtl:group-data-[state=closed]:rotate-90"
						/>
						<span className="flex-1">{name}</span>
						<span className="text-body-md font-normal text-muted-foreground">
							{t("admin.roles.groupCount", {
								selected: group.items.filter((item) =>
									selectedKeys.includes(item.key),
								).length,
								total: group.items.length,
							})}
						</span>
					</CollapsibleTrigger>
				</h3>
			</div>
			<CollapsibleContent>
				<ul>
					{group.items.map((item) => (
						<PermissionRow
							key={item.key}
							permission={item}
							selected={selectedKeys.includes(item.key)}
							onToggle={() =>
								onChange(togglePermission(selectedKeys, item.key))
							}
						/>
					))}
				</ul>
			</CollapsibleContent>
		</Collapsible>
	);
}

type PermissionRowProps = {
	readonly permission: Permission;
	readonly selected: boolean;
	readonly onToggle: () => void;
};

/** A Permission the app has no wording for shows its key and the backend's text. */
function PermissionRow({ permission, selected, onToggle }: PermissionRowProps) {
	const { t } = useTranslation();
	const id = useId();
	const copy = permissionCopyId(permission.key);
	return (
		<li className="flex items-start gap-3 border-t border-border px-4 py-3 md:px-6">
			<Checkbox
				id={id}
				className="mt-0.5"
				checked={selected}
				onCheckedChange={onToggle}
				aria-describedby={`${id}-description`}
			/>
			<div className="flex min-w-0 flex-col gap-1">
				<label htmlFor={id} className="cursor-pointer text-body-md font-medium">
					{copy ? (
						t(`admin.roles.permission.${copy}.name`)
					) : (
						<bdi dir="ltr" className="break-all">
							{permission.key}
						</bdi>
					)}
				</label>
				<p
					id={`${id}-description`}
					className="text-body-md text-muted-foreground"
				>
					{copy
						? t(`admin.roles.permission.${copy}.description`)
						: permission.description || t("admin.roles.unknownPermission")}
				</p>
			</div>
		</li>
	);
}
