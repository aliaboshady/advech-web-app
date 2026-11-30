import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en" },
	}),
}));

// A static render sends no request.
vi.mock("@/hooks/useRequest", () => ({
	default: () => ({ request: () => Promise.resolve({}), isLoading: false }),
}));
vi.mock("../api/update-zone", () => ({ updateZone: () => {} }));

// Dialogs open in a portal; these stand-ins render what they would hold.
vi.mock("@/components/ui/dialog", () => {
	const frame = ({ children }: { children?: ReactNode }) =>
		createElement("div", null, children);
	return {
		Dialog: frame,
		DialogClose: frame,
		DialogContent: frame,
		DialogDescription: frame,
		DialogFooter: frame,
		DialogHeader: frame,
		DialogTitle: frame,
	};
});

const { RenameZoneDialog } = await import("./RenameZoneDialog");

describe("RenameZoneDialog", () => {
	const html = renderToStaticMarkup(
		createElement(RenameZoneDialog, {
			zone: { id: "zone-1", name: "Airport" },
			onClose: () => {},
			onRenamed: () => {},
			onNotFound: () => {},
		}),
	);

	it("starts from the saved name with Save disabled until it changes", () => {
		expect(html).toContain('value="Airport"');
		expect(html).toMatch(
			/<button[^>]*disabled=""[^>]*>zones\.edit\.save<\/button>/,
		);
	});

	it("says that the new name applies to every Campaign targeting the Zone", () => {
		expect(html).toContain("zones.edit.appliesToCampaigns");
	});
});
