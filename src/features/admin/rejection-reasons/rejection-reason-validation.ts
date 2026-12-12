import * as Yup from "yup";
import {
	rejectionReasonKeyIssue,
	rejectionReasonKeyMessageKey,
} from "./rejection-reason-key";
import { RejectionReasonFormMode } from "./types";

const LABEL_MAX_LENGTH = 200;

function labelField(
	requiredKey: string,
	maxKey: string,
): Yup.StringSchema<string> {
	return Yup.string()
		.transform((value: string) => value.trim())
		.required(requiredKey)
		.max(LABEL_MAX_LENGTH, maxKey);
}

/** Client-side limits for a Rejection reason, matching the admin contract. */
export function rejectionReasonValidationSchema(mode: RejectionReasonFormMode) {
	return Yup.object({
		key:
			mode === "edit"
				? Yup.string()
				: Yup.string()
						.test("rejection-reason-key", (value, context) => {
							const issue = rejectionReasonKeyIssue((value ?? "").trim());
							if (issue === null) {
								return true;
							}
							return context.createError({
								message: rejectionReasonKeyMessageKey(issue),
							});
						}),
		labelAr: labelField(
			"rejectionReasonLabelArRequired",
			"rejectionReasonLabelArMax",
		),
		labelEn: labelField(
			"rejectionReasonLabelEnRequired",
			"rejectionReasonLabelEnMax",
		),
		documentTypeKeys: Yup.array().of(Yup.string().required()).default([]),
	});
}
