import { RejectionReason } from "./driver-detail";

/** A Rejection reason in the Admin's language. */
export function rejectionReasonLabel(
	reason: RejectionReason,
	language: string,
): string {
	return language === "ar" ? reason.labelAr : reason.labelEn;
}
