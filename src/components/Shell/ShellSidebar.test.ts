import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { AdminAccess } from "@/features/access/admin-access";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, values?: Record<string, unknown>) =>
			values ? `${key} ${JSON.stringify(values)}` : key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) =>
		createElement(
			"a",
			{
				href: to,
				"aria-current": (rest as Record<string, unknown>)["aria-current"],
			},
			children,
		),
	useRouter: () => ({ invalidate: async () => {} }),
}));

vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} });

const { SidebarProvider } = await import("@/components/ui/sidebar");
const { TooltipProvider } = await import("@/components/ui/tooltip");
const { ShellSidebar } = await import("./ShellSidebar");
const { adminShellNav, advertiserShellNav, currentShellNav, shellUser } =
	await import("./shell-nav");

const inShell = (child: ReactNode) =>
	renderToStaticMarkup(
		createElement(
			TooltipProvider,
			null,
			createElement(SidebarProvider, null, child),
		),
	);

const advertiser = shellUser({
	email: "ada@example.com",
	firstName: "Ada",
	lastName: "Lovelace",
	imagePath: "",
	access: null,
});

function renderSidebar(props: {
	area: "advertiser" | "admin";
	access?: AdminAccess;
	pathname: string;
}) {
	const groups =
		props.area === "admin"
			? adminShellNav(props.access ?? null)
			: advertiserShellNav();
	const current = currentShellNav(groups, props.pathname);
	return inShell(
		createElement(ShellSidebar, {
			area: props.area,
			groups,
			current,
			user: props.access
				? shellUser({
						email: "root@example.com",
						firstName: "Rae",
						lastName: "Admin",
						imagePath: "",
						access: props.access,
					})
				: advertiser,
			onLogout: () => {},
			isLoggingOut: false,
		}),
	);
}

/** Every link in the markup marked as the current page. */
const currentLinks = (html: string) =>
	[...html.matchAll(/<a href="([^"]+)" aria-current="page"/g)].map(
		(match) => match[1],
	);

describe("ShellSidebar", () => {
	it("marks only the current page's link as the page for screen readers", () => {
		const html = renderSidebar({ area: "advertiser", pathname: "/campaigns" });
		expect(currentLinks(html)).toEqual(["/campaigns"]);
	});

	it("keeps the list link as a way back from a page under it", () => {
		const html = renderSidebar({
			area: "advertiser",
			pathname: "/campaigns/c-1/identity",
		});
		expect(currentLinks(html)).toEqual([]);
		expect(html).toContain('<a href="/campaigns" aria-current="true"');
	});

	it("shows the Advertiser area, group headings and every Advertiser screen", () => {
		const html = renderSidebar({ area: "advertiser", pathname: "/" });
		expect(html).toContain("shell.area.advertiser");
		expect(html).toContain("shell.groups.workspace");
		expect(html).toContain("shell.groups.account");
		for (const href of ["/", "/campaigns", "/zones", "/billing", "/settings"]) {
			expect(html).toContain(`href="${href}"`);
		}
	});

	it("shows an Advertiser's name with their email under it", () => {
		const html = renderSidebar({ area: "advertiser", pathname: "/" });
		expect(html).toContain("Ada Lovelace");
		expect(html).toContain("ada@example.com");
	});

	it("shows an Admin's name and Role labels, and only the screens they may open", () => {
		const html = renderSidebar({
			area: "admin",
			pathname: "/admin",
			access: {
				isSuperAdmin: false,
				roles: [{ id: "r1", name: "Reviewer" }],
				permissions: ["drivers:read"],
			},
		});
		expect(html).toContain("shell.area.admin");
		expect(html).toContain("Rae Admin");
		expect(html).toContain("Reviewer");
		expect(html).toContain('href="/admin/drivers"');
		expect(html).not.toContain('href="/admin/roles"');
		expect(html).not.toContain("shell.groups.lookups");
		expect(currentLinks(html)).toEqual(["/admin"]);
	});
});
