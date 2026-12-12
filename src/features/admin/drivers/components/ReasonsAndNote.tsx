import { useTranslation } from "react-i18next";
import { DocumentRejection } from "../driver-detail";
import { rejectionReasonLabel } from "../rejection-reason-label";

/** A rejection's reasons in the Admin's language, then its note. */
export function ReasonsAndNote({
	rejection,
}: {
	readonly rejection: DocumentRejection;
}) {
	const { i18n } = useTranslation();
	const note = rejection.note?.trim();
	return (
		<>
			{rejection.reasons.length > 0 ? (
				<ul className="list-disc ps-5 text-body-md">
					{rejection.reasons.map((reason) => (
						<li key={reason.key} className="wrap-break-word">
							{rejectionReasonLabel(reason, i18n.language)}
						</li>
					))}
				</ul>
			) : null}
			{note ? (
				<p className="wrap-break-word whitespace-pre-wrap text-body-md">
					{note}
				</p>
			) : null}
		</>
	);
}
