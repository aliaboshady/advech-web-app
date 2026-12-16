import { Outlet, useLocation, useRouteContext } from "@tanstack/react-router";
import { ShellSidebar } from "@/components/Shell/ShellSidebar";
import { ShellTopBar } from "@/components/Shell/ShellTopBar";
import {
	adminShellNav,
	advertiserShellNav,
	currentShellNav,
	shellUser,
} from "@/components/Shell/shell-nav";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useLogout } from "@/hooks/useLogout";

/** The sidebar and top bar for the signed-in Advertiser or Admin. */
export function PrivateShell() {
	const { me } = useRouteContext({ from: "__root__" });
	const { pathname } = useLocation();
	const { handleLogout, isLoggingOut } = useLogout();
	const isAdmin = me?.actorType === "ADMIN";
	const groups = isAdmin
		? adminShellNav(me?.access ?? null)
		: advertiserShellNav();
	const current = currentShellNav(groups, pathname);
	return (
		<TooltipProvider>
			<SidebarProvider>
				<ShellSidebar
					area={isAdmin ? "admin" : "advertiser"}
					groups={groups}
					current={current}
					user={shellUser(me ?? null)}
					onLogout={() => void handleLogout()}
					isLoggingOut={isLoggingOut}
				/>
				<SidebarInset>
					<ShellTopBar current={current} />
					<Outlet />
				</SidebarInset>
			</SidebarProvider>
		</TooltipProvider>
	);
}
