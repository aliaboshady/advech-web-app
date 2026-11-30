import { ChevronDownIcon, PencilIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuPortal,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Zone } from "../types";
import { DeleteZoneDialog } from "./DeleteZoneDialog";
import { RenameZoneDialog } from "./RenameZoneDialog";

type ZoneRef = Pick<Zone, "id" | "name">;

type Props = {
	zones: readonly ZoneRef[];
	/** The Campaign open on this screen; see `ZoneInUseNotice`. */
	currentCampaignId: string;
	onRenamed: (zone: ZoneRef) => void;
	/** Runs once a Zone no longer exists, to drop it from the screen. */
	onDeleted: (zone: ZoneRef) => void;
};

type Pending = { action: "rename" | "delete"; zone: ZoneRef };

/** A menu that renames or deletes any saved Zone, one submenu per Zone. */
export function ZoneManageMenu({
	zones,
	currentCampaignId,
	onRenamed,
	onDeleted,
}: Props) {
	const { t, i18n } = useTranslation();
	const [pending, setPending] = useState<Pending | null>(null);
	const close = () => setPending(null);

	return (
		<>
			<DropdownMenu dir={i18n.dir()}>
				<DropdownMenuTrigger asChild disabled={zones.length === 0}>
					<Button
						type="button"
						variant="secondary"
						disabled={zones.length === 0}
					>
						{t("campaigns.targeting.manageZones.trigger")}
						<ChevronDownIcon aria-hidden="true" />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent className="w-max max-w-72">
					{zones.map((zone) => (
						<DropdownMenuSub key={zone.id}>
							<DropdownMenuSubTrigger>
								<span dir="auto" className="truncate">
									{zone.name}
								</span>
							</DropdownMenuSubTrigger>
							<DropdownMenuPortal>
								<DropdownMenuSubContent>
									<DropdownMenuItem
										onSelect={() => setPending({ action: "rename", zone })}
									>
										<PencilIcon aria-hidden="true" />
										{t("campaigns.targeting.manageZones.rename")}
									</DropdownMenuItem>
									<DropdownMenuItem
										variant="destructive"
										onSelect={() => setPending({ action: "delete", zone })}
									>
										<TrashIcon aria-hidden="true" />
										{t("common.delete")}
									</DropdownMenuItem>
								</DropdownMenuSubContent>
							</DropdownMenuPortal>
						</DropdownMenuSub>
					))}
				</DropdownMenuContent>
			</DropdownMenu>

			{pending?.action === "rename" ? (
				<RenameZoneDialog
					zone={pending.zone}
					onClose={close}
					onRenamed={onRenamed}
					onNotFound={onDeleted}
				/>
			) : null}
			{pending?.action === "delete" ? (
				<DeleteZoneDialog
					open
					setOpen={(open) => {
						if (!open) {
							close();
						}
					}}
					item={pending.zone}
					onDeleted={onDeleted}
					onNotFound={onDeleted}
					currentCampaignId={currentCampaignId}
				/>
			) : null}
		</>
	);
}
