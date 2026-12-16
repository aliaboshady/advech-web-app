/**
 * Radix computes an anchored popup's transform origin in physical terms: a
 * start-aligned popup always grows from its left edge. Under `dir="rtl"` the
 * popup is right-aligned, so mirror the inline origin to keep it growing out
 * of the trigger (Origin-aware menu, DESIGN.md). Popups with an arrow keep
 * Radix's arrow-based origin and don't need this.
 */
export const RTL_ANCHORED_ORIGIN =
	"rtl:data-[side=bottom]:data-[align=start]:origin-top-right rtl:data-[side=bottom]:data-[align=end]:origin-top-left rtl:data-[side=top]:data-[align=start]:origin-bottom-right rtl:data-[side=top]:data-[align=end]:origin-bottom-left";
