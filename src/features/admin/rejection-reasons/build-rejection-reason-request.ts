import { rejectionReasonKeyIssue } from "./rejection-reason-key";
import {
	CreateRejectionReasonBody,
	RejectionReasonFormValues,
	RetireRejectionReasonBody,
	UpdateRejectionReasonBody,
} from "./types";

/**
 * Body for creating a Rejection reason.
 * Returns null when the key is not lowercase words joined by hyphens,
 * so that key is not sent.
 */
export function buildCreateRejectionReasonBody(
	values: RejectionReasonFormValues,
): CreateRejectionReasonBody | null {
	const key = values.key.trim();
	if (rejectionReasonKeyIssue(key) !== null) {
		return null;
	}
	return {
		key,
		labelAr: values.labelAr.trim(),
		labelEn: values.labelEn.trim(),
		documentTypeKeys: [...values.documentTypeKeys],
	};
}

/**
 * Body for editing a Rejection reason.
 * The key stays fixed after creation, and retiring is its own request,
 * so neither `key` nor `active` is included.
 */
export function buildUpdateRejectionReasonBody(
	values: RejectionReasonFormValues,
): UpdateRejectionReasonBody {
	return {
		labelAr: values.labelAr.trim(),
		labelEn: values.labelEn.trim(),
		documentTypeKeys: [...values.documentTypeKeys],
	};
}

/** Body that retires a reason (`active: false`) or restores it. */
export function buildRetireRejectionReasonBody(
	active: boolean,
): RetireRejectionReasonBody {
	return { active };
}
