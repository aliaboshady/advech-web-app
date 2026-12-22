import {
	Building2,
	Car,
	ClipboardList,
	Clock,
	House,
	LayoutDashboardIcon,
	ListChecks,
	type LucideIcon,
	MapPinnedIcon,
	MegaphoneIcon,
	ReceiptIcon,
	Route as RouteIcon,
	ScrollText,
	SettingsIcon,
	Shield,
	Sparkles,
	Target,
	UserPlus,
	Users,
} from "lucide-react";
import type { AdminAccess } from "@/features/access/admin-access";
import { adminRoleLabels } from "@/features/access/admin-role-labels";
import {
	type AdminSidebarLabelKey,
	visibleAdminSidebarEntries,
} from "@/features/access/admin-sidebar";
import type { User } from "@/features/users/types";
import { getUserInitials } from "@/lib/utils";

type AdvertiserLabelKey =
	| "sidebar.dashboard"
	| "sidebar.campaigns"
	| "sidebar.zones"
	| "sidebar.billing"
	| "sidebar.settings";

export type ShellNavItem = {
	readonly id: string;
	readonly to: string;
	readonly labelKey: AdvertiserLabelKey | AdminSidebarLabelKey;
	readonly icon: LucideIcon;
	/** Current only on this exact path, not on the pages under it. */
	readonly exact?: boolean;
};

export type ShellGroupId =
	| "home"
	| "workspace"
	| "account"
	| "review"
	| "lookups"
	| "access";

export type ShellNavGroup = {
	readonly id: ShellGroupId;
	/** null: the group has no heading (home sits on its own). */
	readonly labelKey: `shell.groups.${Exclude<ShellGroupId, "home">}` | null;
	readonly items: readonly ShellNavItem[];
};

const groupLabelKey = (id: ShellGroupId): ShellNavGroup["labelKey"] =>
	id === "home" ? null : `shell.groups.${id}`;

/** The Advertiser sidebar: Dashboard, then Workspace and Account. */
export function advertiserShellNav(): readonly ShellNavGroup[] {
	const groups: [ShellGroupId, ShellNavItem[]][] = [
		[
			"home",
			[
				{
					id: "dashboard",
					to: "/",
					labelKey: "sidebar.dashboard",
					icon: LayoutDashboardIcon,
					exact: true,
				},
			],
		],
		[
			"workspace",
			[
				{
					id: "campaigns",
					to: "/campaigns",
					labelKey: "sidebar.campaigns",
					icon: MegaphoneIcon,
				},
				{
					id: "zones",
					to: "/zones",
					labelKey: "sidebar.zones",
					icon: MapPinnedIcon,
				},
			],
		],
		[
			"account",
			[
				{
					id: "billing",
					to: "/billing",
					labelKey: "sidebar.billing",
					icon: ReceiptIcon,
				},
				{
					id: "settings",
					to: "/settings",
					labelKey: "sidebar.settings",
					icon: SettingsIcon,
				},
			],
		],
	];
	return groups.map(([id, items]) => ({
		id,
		labelKey: groupLabelKey(id),
		items,
	}));
}

const adminGroupOrder: readonly ShellGroupId[] = [
	"home",
	"review",
	"lookups",
	"access",
];

const adminEntryGroup: Record<string, ShellGroupId> = {
	home: "home",
	advertisers: "review",
	drivers: "review",
	"live-map": "review",
	"past-routes": "review",
	objectives: "lookups",
	interests: "lookups",
	"venue-types": "lookups",
	"schedule-presets": "lookups",
	"rejection-reasons": "lookups",
	admins: "access",
	roles: "access",
	invites: "access",
	"audit-log": "access",
};

const adminEntryIcon: Record<string, LucideIcon> = {
	home: House,
	advertisers: ClipboardList,
	drivers: Car,
	"live-map": MapPinnedIcon,
	"past-routes": RouteIcon,
	objectives: Target,
	interests: Sparkles,
	"venue-types": Building2,
	"schedule-presets": Clock,
	"rejection-reasons": ListChecks,
	admins: Users,
	roles: Shield,
	invites: UserPlus,
	"audit-log": ScrollText,
};

/**
 * The Admin sidebar: the entries this Admin may open, grouped.
 * A group with no entry left is dropped.
 */
export function adminShellNav(
	access: AdminAccess | null,
): readonly ShellNavGroup[] {
	const byGroup = new Map<ShellGroupId, ShellNavItem[]>();
	for (const entry of visibleAdminSidebarEntries(access)) {
		if (entry.labelKey === undefined) continue;
		const groupId = adminEntryGroup[entry.id] ?? "home";
		const items = byGroup.get(groupId) ?? [];
		items.push({
			id: entry.id,
			to: entry.path,
			labelKey: entry.labelKey,
			icon: adminEntryIcon[entry.id] ?? House,
			exact: entry.path === "/admin",
		});
		byGroup.set(groupId, items);
	}
	return adminGroupOrder.flatMap((id) => {
		const items = byGroup.get(id);
		return items ? [{ id, labelKey: groupLabelKey(id), items }] : [];
	});
}

function matches(item: ShellNavItem, pathname: string): boolean {
	if (pathname === item.to) return true;
	return !item.exact && pathname.startsWith(`${item.to}/`);
}

export type ShellNavMatch = {
	readonly group: ShellNavGroup;
	readonly item: ShellNavItem;
	/** The entry's own page, not a page under it. */
	readonly isPage: boolean;
};

/** The entry for the page at `pathname`, with its group; the longest match wins. */
export function currentShellNav(
	groups: readonly ShellNavGroup[],
	pathname: string,
): ShellNavMatch | null {
	let found: ShellNavMatch | null = null;
	for (const group of groups) {
		for (const item of group.items) {
			if (!matches(item, pathname)) continue;
			if (found === null || item.to.length > found.item.to.length) {
				found = { group, item, isPage: pathname === item.to };
			}
		}
	}
	return found;
}

export type ShellUser = {
	readonly name: string;
	readonly email: string;
	readonly image: string | undefined;
	readonly initials: string;
	/** An Admin's Role labels, joined; empty for an Advertiser. */
	readonly roles: string;
};

/** Who is signed in, as the sidebar footer shows it. */
export function shellUser(
	me: Pick<
		User,
		"email" | "firstName" | "lastName" | "imagePath" | "access"
	> | null,
): ShellUser {
	const email = me?.email ?? "";
	const name = [me?.firstName, me?.lastName].filter(Boolean).join(" ") || email;
	const roles = adminRoleLabels(me?.access ?? null);
	return {
		name,
		email,
		image: me?.imagePath,
		initials: getUserInitials(me?.firstName, me?.lastName, me?.email),
		roles: roles.join(" · "),
	};
}
