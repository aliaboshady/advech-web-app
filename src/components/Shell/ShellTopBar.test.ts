import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	useRouter: () => ({ invalidate: async () => {} }),
}));

vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} });

const { SidebarProvider } = await import("@/components/ui/sidebar");
const { ShellTopBar } = await import("./ShellTopBar");
const { advertiserShellNav, currentShellNav } = await import("./shell-nav");

const inShell = (child: ReactNode) =>
	renderToStaticMarkup(createElement(SidebarProvider, null, child));

describe("ShellTopBar", () => {
	const groups = advertiserShellNav();

	it("names the group and the current page in a breadcrumb", () => {
		const html = inShell(
			createElement(ShellTopBar, {
				current: currentShellNav(groups, "/zones"),
			}),
		);
		expect(html).toContain('aria-label="common.breadcrumb"');
		expect(html).toContain("shell.groups.workspace");
		expect(html).toMatch(/aria-current="page"[^>]*>sidebar\.zones</);
	});

	it("does not call the list the page on a page under it", () => {
		const html = inShell(
			createElement(ShellTopBar, {
				current: currentShellNav(groups, "/zones/z-1"),
			}),
		);
		expect(html).toContain(">sidebar.zones<");
		expect(html).not.toContain('aria-current="page"');
	});

	// Dark is the default theme when nothing is saved.
	it("keeps the theme button, pressed while dark mode is on, and the language button", () => {
		const html = inShell(createElement(ShellTopBar, { current: null }));
		expect(html).toMatch(/aria-label="common.darkMode" aria-pressed="true"/);
		expect(html).toContain("common.arabic");
		expect(html).not.toContain("common.breadcrumb");
	});
});
