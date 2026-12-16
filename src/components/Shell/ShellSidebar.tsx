import { Link } from "@tanstack/react-router";
import { ChevronsUpDown, LoaderCircleIcon, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
	GLIDE_CONTAINER_CLASSES,
	GlideIndicator,
	glideItem,
	useGlide,
} from "@/components/Glide/GlideIndicator";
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
import type { ShellNavGroup, ShellNavMatch, ShellUser } from "./shell-nav";

/**
 * The current entry uses neutral emphasis (the accent surface and a thin bar
 * at the start edge), never orange. The glide indicator draws both, so the
 * entry drops its own active background.
 */
const CURRENT_ITEM_INDICATOR_CLASSES =
	"rounded-md bg-sidebar-accent before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-foreground";

export function ShellSidebar({
	area,
	groups,
	current,
	user,
	onLogout,
	isLoggingOut,
}: {
	area: "advertiser" | "admin";
	groups: readonly ShellNavGroup[];
	/** The entry for the page on screen, if the sidebar lists it. */
	current: ShellNavMatch | null;
	user: ShellUser;
	onLogout: () => void;
	/** True while the logout request runs: the Logout item shows pending. */
	isLoggingOut: boolean;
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
			<ShellNav groups={groups} current={current} />
			<SidebarFooter className="border-t border-sidebar-border">
				<UserMenu user={user} onLogout={onLogout} isLoggingOut={isLoggingOut} />
			</SidebarFooter>
		</Sidebar>
	);
}

/**
 * The entries, with the current entry's highlight gliding to the page opened.
 * Its own component so the glide measures whenever the entries mount: the
 * mobile sheet mounts them only when opened.
 */
function ShellNav({
	groups,
	current,
}: {
	groups: readonly ShellNavGroup[];
	current: ShellNavMatch | null;
}) {
	const { t } = useTranslation();
	const glide = useGlide<HTMLDivElement>(current?.item.id ?? null);
	return (
		<SidebarContent
			ref={glide.containerRef}
			className={cn(GLIDE_CONTAINER_CLASSES, "gap-0 py-2")}
		>
			<GlideIndicator
				glide={glide}
				className={CURRENT_ITEM_INDICATOR_CLASSES}
			/>
			{groups.map((group) => (
				<SidebarGroup key={group.id} className="py-1">
					{group.labelKey ? (
						<SidebarGroupLabel className="text-label-caps text-muted-foreground">
							{t(group.labelKey)}
						</SidebarGroupLabel>
					) : null}
					<SidebarMenu>
						{group.items.map((item) => {
							const isCurrent = item.id === current?.item.id;
							// On the entry's own page the link goes nowhere new, so it
							// is the page and is not clickable; under it (a Campaign of
							// the list) it is a way back.
							const isPage = isCurrent && current.isPage;
							const label = t(item.labelKey);
							return (
								<SidebarMenuItem key={item.id}>
									<SidebarMenuButton
										asChild
										tooltip={label}
										isActive={isCurrent}
										className={cn(
											"relative h-9 data-active:bg-transparent",
											isPage && "pointer-events-none",
										)}
										{...glideItem(item.id)}
									>
										<Link
											to={item.to}
											aria-current={
												isPage ? "page" : isCurrent ? "true" : undefined
											}
											tabIndex={isPage ? -1 : undefined}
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
	);
}

function UserMenu({
	user,
	onLogout,
	isLoggingOut,
}: {
	user: ShellUser;
	onLogout: () => void;
	isLoggingOut: boolean;
}) {
	const { isMobile } = useSidebar();
	const { t, i18n } = useTranslation();
	const isRtl = i18n.dir() === "rtl";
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
									<span className="truncate text-body-md text-muted-foreground">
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
						{/* Button to progress, pending only (the page leaves on success):
						    the menu stays open so the pending item stays in view. */}
						<DropdownMenuItem
							variant="destructive"
							disabled={isLoggingOut}
							aria-busy={isLoggingOut || undefined}
							// Disabled while pending, but the spinner stays at full strength.
							className={isLoggingOut ? "data-disabled:opacity-100" : undefined}
							onSelect={(event) => {
								event.preventDefault();
								onLogout();
							}}
						>
							{isLoggingOut ? (
								<LoaderCircleIcon
									aria-hidden="true"
									className="motion-safe:animate-spin"
								/>
							) : (
								<LogOut />
							)}
							{t("common.logout")}
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
