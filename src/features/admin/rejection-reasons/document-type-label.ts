import { TFunction } from "i18next";
import { documentName } from "../drivers/document-name";
import { documentDisplayName } from "../drivers/driver-review-rules";

/** A document type's name in the Admin's language, or its key. */
export function documentTypeLabel(key: string, t: TFunction): string {
	return documentName(documentDisplayName({ key, name: key }), t);
}
