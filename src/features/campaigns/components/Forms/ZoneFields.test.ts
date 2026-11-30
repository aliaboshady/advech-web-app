import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: { name?: string }) =>
			options?.name ? `${key} ${options.name}` : key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

vi.mock("@tanstack/react-router", () => ({
	Link: ({ to, children }: { to: string; children: ReactNode }) =>
		createElement("a", { href: to }, children),
}));

// A static render sends no request and never opens a dialog.
vi.mock("@/hooks/useRequest", () => ({
	default: () => ({ request: () => Promise.resolve({}), isLoading: false }),
}));
vi.mock("@/features/zones/api/create-zone", () => ({ createZone: () => {} }));
vi.mock("@/features/zones/components/DeleteZoneDialog", () => ({
	DeleteZoneDialog: () => null,
}));
vi.mock("@/features/zones/components/RenameZoneDialog", () => ({
	RenameZoneDialog: () => null,
}));
vi.mock("@/features/zones/components/PointZoneMap", () => ({
	PointZoneMap: () => null,
}));
vi.mock("@/components/inputs/Dropdown", () => ({ default: () => null }));

// Menus open in a portal; these stand-ins render what they would hold.
vi.mock("@/components/ui/dropdown-menu", () => {
	const frame = ({ children }: { children?: ReactNode }) =>
		createElement("div", null, children);
	return {
		DropdownMenu: frame,
		DropdownMenuTrigger: frame,
		DropdownMenuContent: frame,
		DropdownMenuItem: frame,
		DropdownMenuSub: frame,
		DropdownMenuSubTrigger: frame,
		DropdownMenuSubContent: frame,
		DropdownMenuPortal: frame,
	};
});

const { ZoneFields } = await import("./ZoneFields");

const zones = [
	{ id: "zone-1", name: "Airport" },
	{ id: "zone-2", name: "Downtown" },
];

function render(props: { readOnly: boolean; zones?: typeof zones }): string {
	return renderToStaticMarkup(
		createElement(ZoneFields, {
			campaignId: "campaign-1",
			zones: props.zones ?? zones,
			inclusionZoneIds: [],
			exclusionZoneIds: [],
			readOnly: props.readOnly,
			inclusionError: "",
			exclusionError: "",
			zonesError: "",
			onInclusionChange: () => {},
			onExclusionChange: () => {},
			onZoneCreated: () => {},
			onZoneRenamed: () => {},
			onZoneDeleted: () => {},
		}),
	);
}

const count = (html: string, text: string): number =>
	html.split(text).length - 1;

describe("ZoneFields", () => {
	it("offers to rename or delete each Zone and links to the Zone library", () => {
		const html = render({ readOnly: false });
		expect(html).toContain("campaigns.targeting.manageZones.trigger");
		expect(html).toContain("Airport");
		expect(html).toContain("Downtown");
		expect(count(html, "campaigns.targeting.manageZones.rename")).toBe(2);
		expect(count(html, "common.delete")).toBe(2);
		expect(html).toContain('href="/zones"');
	});

	it("shows no Zone actions on a read-only Campaign", () => {
		const html = render({ readOnly: true });
		expect(html).not.toContain("campaigns.targeting.manageZones");
		expect(html).not.toContain("common.delete");
		expect(html).not.toContain('href="/zones"');
	});

	it("disables Manage while there are no Zones, keeping the library link", () => {
		const html = render({ readOnly: false, zones: [] });
		expect(html).toMatch(
			/<button[^>]*disabled=""[^>]*>(?:(?!<\/button>).)*manageZones\.trigger/,
		);
		expect(html).toContain('href="/zones"');
	});
});
