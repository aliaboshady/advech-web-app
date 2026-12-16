import { describe, expect, it } from "vitest";
import { glideBox, shouldGlide } from "./glide-state";

/** A container whose padding box spans x 100–400, starting at y 50. */
const container = { left: 100, right: 400, top: 50 };
const noScroll = { left: 0, top: 0 };
/** An item 60×30 at x 130–190, y 60. */
const item = { left: 130, right: 190, top: 60, width: 60, height: 30 };

describe("glideBox", () => {
	it("places the indicator over the item, from the left edge in LTR", () => {
		expect(
			glideBox({ container, scroll: noScroll, item, direction: "ltr" }),
		).toEqual({ insetInlineStart: 30, top: 10, width: 60, height: 30 });
	});
	it("measures from the right edge in RTL", () => {
		expect(
			glideBox({ container, scroll: noScroll, item, direction: "rtl" }),
		).toEqual({ insetInlineStart: 210, top: 10, width: 60, height: 30 });
	});
	it("keeps its place inside a scrolled container", () => {
		// Scrolled 40px down: the item's rect moved up 40px, the indicator did not.
		const scrolled = { ...item, top: 20 };
		expect(
			glideBox({
				container,
				scroll: { left: 0, top: 40 },
				item: scrolled,
				direction: "ltr",
			}).top,
		).toBe(10);
	});
	it("keeps its place inside an RTL container scrolled along the inline axis", () => {
		// RTL scrollLeft runs negative: scrolled 25px, the item moved right 25px.
		const scrolled = { ...item, left: 155, right: 215 };
		expect(
			glideBox({
				container,
				scroll: { left: -25, top: 0 },
				item: scrolled,
				direction: "rtl",
			}).insetInlineStart,
		).toBe(210);
	});
});

describe("shouldGlide", () => {
	it("places the first item without moving (a cold load)", () => {
		expect(shouldGlide(undefined, "30d")).toBe(false);
	});
	it("glides when the selection moves to another item", () => {
		expect(shouldGlide("7d", "30d")).toBe(true);
	});
	it("jumps when the same item is re-measured (resize, language change)", () => {
		expect(shouldGlide("30d", "30d")).toBe(false);
	});
	it("appears in place when the selection comes back from none", () => {
		expect(shouldGlide(null, "30d")).toBe(false);
	});
});
