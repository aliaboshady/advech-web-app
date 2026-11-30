import { TFunction } from "i18next";
import { DocumentDisplayName } from "./driver-review-rules";

/** A Document's name in the Admin's language, or the backend's name. */
export function documentName(
	displayName: DocumentDisplayName,
	t: TFunction,
): string {
	return "nameKey" in displayName ? t(displayName.nameKey) : displayName.name;
}
