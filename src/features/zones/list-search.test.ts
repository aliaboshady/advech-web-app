import { describe, expect, it } from "vitest";
import { parseZoneLibrarySearch } from "./list-search";

describe("parseZoneLibrarySearch", () => {
	it("keeps only a search with text in it", () => {
		expect(parseZoneLibrarySearch({ q: "tower", page: 2 })).toEqual({
			q: "tower",
		});
		expect(parseZoneLibrarySearch({ q: "" })).toEqual({});
	});
});
