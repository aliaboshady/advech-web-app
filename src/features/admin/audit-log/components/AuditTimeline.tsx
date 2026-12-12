import { useTranslation } from "react-i18next";
import { Skeleton } from "@/components/ui/skeleton";
import type { Translate } from "../audit-changes";
import { type DayHeading, groupEventsByDay } from "../audit-day-groups";
import type { AuditEvent } from "../types";
import { AuditEventItem } from "./AuditEventItem";

type Props = {
	readonly events: readonly AuditEvent[];
	readonly now: Date;
	readonly translate: Translate;
};

/** Events newest first, under one heading per local day. */
export function AuditTimeline({ events, now, translate }: Props) {
	const groups = groupEventsByDay(events, now);
	return (
		<div className="flex flex-col gap-section">
			{groups.map((group) => (
				<section key={group.key} className="flex flex-col gap-stack">
					<h2 className="text-label-caps text-muted-foreground">
						<DayTitle heading={group.heading} />
					</h2>
					<ol className="flex flex-col">
						{group.events.map((event, index) => (
							<AuditEventItem
								key={event.id}
								event={event}
								translate={translate}
								isLast={index === group.events.length - 1}
							/>
						))}
					</ol>
				</section>
			))}
		</div>
	);
}

function DayTitle({ heading }: { heading: DayHeading }) {
	const { t, i18n } = useTranslation();
	const date = new Intl.DateTimeFormat(i18n.language, {
		month: "short",
		day: "numeric",
		...(heading.showYear ? { year: "numeric" } : {}),
	}).format(heading.day);
	if (heading.kind === "today") {
		return t("admin.auditLog.days.today", { date });
	}
	if (heading.kind === "yesterday") {
		return t("admin.auditLog.days.yesterday", { date });
	}
	return date;
}

/** Placeholder rows while the first page loads. */
export function AuditTimelineSkeleton() {
	const { t } = useTranslation();
	return (
		<div
			role="status"
			aria-label={t("admin.auditLog.loading")}
			className="flex flex-col gap-stack"
		>
			<Skeleton className="h-4 w-32" />
			{[0, 1, 2].map((row) => (
				<div key={row} className="flex gap-3">
					<Skeleton className="size-9 shrink-0 rounded-full" />
					<div className="flex flex-1 flex-col gap-2">
						<Skeleton className="h-5 w-56 max-w-full" />
						<Skeleton className="h-12 w-full rounded-xl" />
					</div>
				</div>
			))}
		</div>
	);
}
