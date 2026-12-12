import {
	ArrowRightIcon,
	ChevronRightIcon,
	CopyIcon,
	UserRoundIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { Button } from "@/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { auditActionVisual } from "../audit-actions";
import { type AuditChangeLine, describeAuditChanges } from "../audit-changes";
import {
	auditActorContact,
	auditEventSummary,
	auditTargetName,
} from "../audit-event-summary";
import type { AuditEvent } from "../types";
import { useTranslate } from "../use-translate";

const DASH = "—";

type Props = {
	readonly event: AuditEvent;
	/** The last event of its day draws no line below its icon. */
	readonly isLast: boolean;
};

/** One event on the timeline: icon, title, severity, time, and its details. */
export function AuditEventItem({ event, isLast }: Props) {
	const { t, i18n } = useTranslation();
	const translate = useTranslate();
	const visual = auditActionVisual(event.action);
	const title = visual.titleKey ? t(visual.titleKey) : event.action;
	const summary = auditEventSummary(event, translate);
	const Icon = visual.icon;
	const time = new Intl.DateTimeFormat(i18n.language, {
		hour: "numeric",
		minute: "2-digit",
	}).format(new Date(event.occurredAt));
	return (
		<li className="relative flex gap-3 pb-6 last:pb-0">
			{isLast ? null : (
				<span
					aria-hidden="true"
					className="absolute start-4.5 top-10 bottom-1 w-px bg-border"
				/>
			)}
			<span
				aria-hidden="true"
				className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground"
			>
				<Icon className="size-4" />
			</span>
			<div className="flex min-w-0 flex-1 flex-col gap-2">
				<div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1">
					<h3 className="text-body-lg font-medium">
						{visual.known ? title : <bdi dir="ltr">{title}</bdi>}
					</h3>
					<StatusBadge kind="audit" status={visual.severity} />
					<time
						dateTime={event.occurredAt}
						className="text-body-md text-muted-foreground"
					>
						{time}
					</time>
				</div>
				<Collapsible className="group/event overflow-hidden rounded-xl border border-border bg-card">
					<CollapsibleTrigger className="flex w-full items-center gap-3 bg-muted/50 px-4 py-3 text-start outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50">
						<Initials initials={summary.initials} />
						<span className="min-w-0 flex-1 truncate text-body-md text-muted-foreground">
							{summary.text}
						</span>
						<ChevronRightIcon
							aria-hidden="true"
							className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]/event:rotate-90 rtl:-scale-x-100 rtl:group-data-[state=open]/event:-rotate-90"
						/>
					</CollapsibleTrigger>
					<CollapsibleContent className="border-t border-border">
						<AuditEventDetails event={event} />
					</CollapsibleContent>
				</Collapsible>
			</div>
		</li>
	);
}

function Initials({ initials }: { initials: string | null }) {
	return (
		<span
			aria-hidden="true"
			className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-label-caps text-secondary-foreground"
		>
			{initials ?? <UserRoundIcon className="size-4" />}
		</span>
	);
}

function Fact({
	label,
	children,
}: {
	label: string;
	children: React.ReactNode;
}) {
	return (
		<div className="flex min-w-0 flex-col gap-1">
			<dt className="text-body-md text-muted-foreground">{label}</dt>
			<dd className="min-w-0 text-body-lg break-words">{children}</dd>
		</div>
	);
}

/** Target, actor, source, changes, reason and the event's reference. */
export function AuditEventDetails({ event }: { event: AuditEvent }) {
	const { t } = useTranslation();
	const translate = useTranslate();
	const lines = describeAuditChanges(event, translate);
	const contact = auditActorContact(event.actor);
	const actor =
		contact ??
		(event.actor === null ? t("admin.auditLog.noActor") : event.actor.id);
	const copyReference = () => {
		navigator.clipboard.writeText(event.id).then(
			() => toast.success(t("admin.auditLog.details.copied")),
			() => toast.error(t("admin.auditLog.details.copyFailed")),
		);
	};
	return (
		<div className="flex flex-col gap-4 p-4">
			<dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Fact label={t("admin.auditLog.details.target")}>
					{auditTargetName(event.target) ?? DASH}
				</Fact>
				<Fact label={t("admin.auditLog.details.actor")}>
					<span className={cn(event.actor === null && "text-muted-foreground")}>
						{actor}
					</span>
				</Fact>
				<Fact label={t("admin.auditLog.details.sourceIp")}>
					<bdi dir="ltr">{event.ipAddress ?? DASH}</bdi>
				</Fact>
				<Fact label={t("admin.auditLog.details.session")}>
					<bdi dir="ltr" className="font-label break-all">
						{event.sessionId ?? DASH}
					</bdi>
				</Fact>
			</dl>
			{lines.length > 0 ? (
				<section className="flex flex-col gap-2">
					<h4 className="text-label-caps text-muted-foreground">
						{t("admin.auditLog.details.changes")}
					</h4>
					<ChangeList lines={lines} />
				</section>
			) : null}
			{event.reason ? (
				<section className="flex flex-col gap-1">
					<h4 className="text-label-caps text-muted-foreground">
						{t("admin.auditLog.details.reason")}
					</h4>
					<p className="text-body-md whitespace-pre-line text-muted-foreground">
						{event.reason}
					</p>
				</section>
			) : null}
			<div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
				<span className="sr-only">{t("admin.auditLog.details.reference")}</span>
				<code
					dir="ltr"
					className="rounded-md border border-border px-2 py-0.5 font-label text-body-md break-all text-muted-foreground"
				>
					{event.id}
				</code>
				<Button type="button" variant="ghost" size="sm" onClick={copyReference}>
					<CopyIcon aria-hidden="true" />
					{t("admin.auditLog.details.copyReference")}
				</Button>
			</div>
		</div>
	);
}

function ChangeList({ lines }: { lines: readonly AuditChangeLine[] }) {
	const { t } = useTranslation();
	return (
		<ul className="flex flex-col gap-1.5">
			{lines.map((line) => (
				<li key={line.key} className="flex flex-col gap-1.5 text-body-md">
					<span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
						<span className="text-muted-foreground">{line.label}:</span>
						{line.from === null ? null : (
							<>
								<span>{line.from}</span>
								<ArrowRightIcon
									role="img"
									aria-label={t("admin.auditLog.details.changedTo")}
									className="size-3.5 text-muted-foreground rtl:-scale-x-100"
								/>
							</>
						)}
						<span className="font-medium">{line.to}</span>
					</span>
					{line.children.length > 0 ? (
						<div className="border-s border-border ps-3">
							<ChangeList lines={line.children} />
						</div>
					) : null}
				</li>
			))}
		</ul>
	);
}
