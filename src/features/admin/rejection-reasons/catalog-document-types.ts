import { KNOWN_DOCUMENT_KEYS } from "../drivers/driver-review-rules";

/**
 * Document types the form offers: the ones the web knows, plus any extra
 * key already on the reason so it can be kept or dropped.
 */
export function catalogDocumentTypes(
	selectedKeys: readonly string[],
): readonly string[] {
	const extras = selectedKeys.filter(
		(key) =>
			!KNOWN_DOCUMENT_KEYS.includes(
				key as (typeof KNOWN_DOCUMENT_KEYS)[number],
			),
	);
	return [...KNOWN_DOCUMENT_KEYS, ...extras];
}
