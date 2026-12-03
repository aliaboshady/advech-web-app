import { Link } from "@tanstack/react-router";
import { ChevronsUpDown, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Logo } from "@/components/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import type { ShellNavGroup, ShellUser } from "./shell-nav";

/**
 * The current page uses neutral emphasis (the accent surface and a thin bar
 * at the start edge), never orange, and is not clickable.
 */
const CURRENT_ITEM_CLASSES =
	"pointer-events-none before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-foreground";

export function ShellSidebar({
	area,
	groups,
	currentId,
	user,
	onLogout,
}: {
	area: "advertiser" | "admin";
	groups: readonly ShellNavGroup[];
	/** The id of the entry for the page on screen, if the sidebar lists it. */
	currentId: string | null;
	user: ShellUser;
	onLogout: () => void;
}) {
	const { t, i18n } = useTranslation();
	const isRtl = i18n.dir() === "rtl";
	return (
		<Sidebar
			dir={isRtl ? "rtl" : "ltr"}
			side={isRtl ? "right" : "left"}
			collapsible="icon"
		>
			<SidebarHeader className="border-b border-sidebar-border">
				<div className="flex items-center gap-3 p-2">
					<Logo variant="icon" alt="" className="size-6 shrink-0" />
					<div className="flex min-w-0 flex-col gap-0.5 group-data-[collapsible=icon]:hidden">
						<Logo variant="wordmark" className="h-4 w-auto self-start" />
						<span className="text-label-caps text-muted-foreground">
							{t(`shell.area.${area}`)}
						</span>
					</div>
				</div>
			</SidebarHeader>
			<SidebarContent className="gap-0 py-2">
				{groups.map((group) => (
					<SidebarGroup key={group.id} className="py-1">
						{group.labelKey ? (
							<SidebarGroupLabel className="text-label-caps text-muted-foreground">
								{t(group.labelKey)}
							</SidebarGroupLabel>
						) : null}
						<SidebarMenu>
							{group.items.map((item) => {
								const isCurrent = item.id === currentId;
								const label = t(item.labelKey);
								return (
									<SidebarMenuItem key={item.id}>
										<SidebarMenuButton
											asChild
											tooltip={label}
											isActive={isCurrent}
											className={cn(
												"relative h-9",
												isCurrent && CURRENT_ITEM_CLASSES,
											)}
										>
											<Link
												to={item.to}
												aria-current={isCurrent ? "page" : undefined}
											>
												<item.icon aria-hidden />
												<span>{label}</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroup>
				))}
			</SidebarContent>
			<SidebarFooter className="border-t border-sidebar-border">
				<UserMenu user={user} onLogout={onLogout} isRtl={isRtl} />
			</SidebarFooter>
		</Sidebar>
	);
}

function UserMenu({
	user,
	onLogout,
	isRtl,
}: {
	user: ShellUser;
	onLogout: () => void;
	isRtl: boolean;
}) {
	const { isMobile } = useSidebar();
	const { t } = useTranslation();
	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<SidebarMenuButton
							size="lg"
							aria-label={t("shell.userMenu", { name: user.name })}
							className="cursor-pointer data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
						>
							<Avatar className="size-8 rounded-md">
								<AvatarImage src={user.image} alt="" />
								<AvatarFallback className="rounded-md">
									{user.initials}
								</AvatarFallback>
							</Avatar>
							<div className="grid flex-1 text-start leading-tight">
								<span className="truncate text-body-md font-medium">
									{user.name}
								</span>
								{user.roles ? (
									<span className="truncate text-label-caps text-muted-foreground">
										{user.roles}
									</span>
								) : (
									<span className="truncate text-xs text-muted-foreground">
										{user.email}
									</span>
								)}
							</div>
							<ChevronsUpDown className="ms-auto size-4" aria-hidden />
						</SidebarMenuButton>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						className="min-w-56"
						side={isMobile ? "bottom" : isRtl ? "left" : "right"}
						align="end"
						sideOffset={4}
					>
						<DropdownMenuLabel className="flex flex-col">
							<span className="truncate">{user.name}</span>
							<span className="truncate text-body-md font-normal text-muted-foreground">
								{user.email}
							</span>
						</DropdownMenuLabel>
						<DropdownMenuSeparator />
						<DropdownMenuItem onClick={onLogout} variant="destructive">
							<LogOut />
							{t("common.logout")}
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
