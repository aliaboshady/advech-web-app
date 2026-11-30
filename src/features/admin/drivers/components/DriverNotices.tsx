import { TriangleAlertIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DriverNotice } from "../driver-review-rules";

const NOTICE_KEYS = {
	consentMissing: "admin.drivers.detail.consentMissing",
	consentOutdated: "admin.drivers.detail.consentOutdated",
} as const satisfies Record<DriverNotice, string>;

/** Warnings the Admin should notice before deciding. */
export function DriverNotices({
	notices,
}: {
	readonly notices: readonly DriverNotice[];
}) {
	const { t } = useTranslation();
	return (
		<ul className="flex flex-col gap-2">
			{notices.map((notice) => (
				<li
					key={notice}
					className="flex items-start gap-2 rounded-md bg-warning-soft p-3 text-body-md text-warning-soft-foreground"
				>
					<TriangleAlertIcon
						aria-hidden="true"
						className="mt-0.5 size-4 shrink-0"
					/>
					<span>{t(NOTICE_KEYS[notice])}</span>
				</li>
			))}
		</ul>
	);
}
