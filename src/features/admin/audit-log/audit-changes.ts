import { ADVERTISER_STATUSES } from "@/features/admin/advertisers/advertiser-summary";
import { isKnownDocumentKey } from "@/features/admin/drivers/driver-review-rules";
import { DRIVER_STATUSES } from "@/features/admin/drivers/driver-summary";
import { SCHEDULE_WEEKDAYS } from "@/features/admin/lookups/schedule-window";
import { permissionCopyId } from "@/features/roles/permission-copy";
import type { AuditChange, AuditEvent, AuditJsonValue } from "./types";

/** A translate function; the page passes i18next's `t`. */
export type Translate = (
	key: string,
	options?: Record<string, unknown>,
) => string;

/** One changed field as text: "from → to", or only "to" when it was created. */
export type AuditChangeLine = {
	readonly key: string;
	readonly label: string;
	readonly from: string | null;
	readonly to: string;
	/** Lines that belong under this one, such as a Document's rejection reasons. */
	readonly children: readonly AuditChangeLine[];
};

const KNOWN_FIELDS = new Set([
	"status",
	"roles",
	"holders",
	"permissions",
	"name",
	"description",
	"sortOrder",
	"days",
	"startTime",
	"endTime",
	"labelAr",
	"labelEn",
	"documentTypeKeys",
	"active",
	"isActive",
]);

const DOCUMENT_DECISIONS = new Set(["PENDING", "APPROVED", "REJECTED"]);
const ADVERTISER_STATUS_SET: ReadonlySet<string> = new Set(ADVERTISER_STATUSES);
const DRIVER_STATUS_SET: ReadonlySet<string> = new Set(DRIVER_STATUSES);
const REASONS_SUFFIX = ".reasons";

function isList(value: AuditJsonValue): value is readonly AuditJsonValue[] {
	return Array.isArray(value);
}

function isRecord(
	value: AuditJsonValue,
): value is { readonly [key: string]: AuditJsonValue } {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A value with no special meaning, as written. */
function plain(value: AuditJsonValue, t: Translate): string {
	if (value === null) {
		return t("admin.auditLog.values.none");
	}
	if (typeof value === "boolean") {
		return t(value ? "admin.auditLog.values.yes" : "admin.auditLog.values.no");
	}
	if (isList(value)) {
		return list(
			value.map((item) => plain(item, t)),
			t,
		);
	}
	if (isRecord(value)) {
		// A reference such as a Role carries its name.
		return typeof value.name === "string" ? value.name : JSON.stringify(value);
	}
	return String(value);
}

function list(items: readonly string[], t: Translate): string {
	return items.length === 0
		? t("admin.auditLog.values.none")
		: items.join(", ");
}

function eachOf(
	value: AuditJsonValue,
	name: (item: AuditJsonValue) => string,
	t: Translate,
): string {
	return isList(value) ? list(value.map(name), t) : plain(value, t);
}

function documentName(key: string, t: Translate): string {
	return isKnownDocumentKey(key)
		? t(`admin.drivers.documents.names.${key}`)
		: key;
}

function permissionName(key: AuditJsonValue, t: Translate): string {
	if (typeof key !== "string") {
		return plain(key, t);
	}
	const copy = permissionCopyId(key);
	return copy ? t(`admin.roles.permission.${copy}.name`) : key;
}

function statusName(
	value: AuditJsonValue,
	targetType: string,
	t: Translate,
): string {
	if (typeof value === "string") {
		if (targetType === "advertiser" && ADVERTISER_STATUS_SET.has(value)) {
			return t(`admin.advertisers.statuses.${value}`);
		}
		if (targetType === "driver" && DRIVER_STATUS_SET.has(value)) {
			return t(`admin.drivers.statuses.${value}`);
		}
	}
	return plain(value, t);
}

function dayName(value: AuditJsonValue, t: Translate): string {
	const weekday = SCHEDULE_WEEKDAYS.find((entry) => entry.day === value);
	return weekday ? t(weekday.labelKey) : plain(value, t);
}

/** A field's value in words, by what the field holds. */
function fieldValue(
	field: string,
	value: AuditJsonValue,
	targetType: string,
	t: Translate,
): string {
	switch (field) {
		case "status":
			return statusName(value, targetType, t);
		case "days":
			return eachOf(value, (item) => dayName(item, t), t);
		case "documentTypeKeys":
			return isList(value) && value.length === 0
				? t("admin.rejectionReasons.allDocumentTypes")
				: eachOf(
						value,
						(item) =>
							typeof item === "string" ? documentName(item, t) : plain(item, t),
						t,
					);
		case "permissions":
			return eachOf(value, (item) => permissionName(item, t), t);
		default:
			return plain(value, t);
	}
}

function fieldLabel(field: string, t: Translate): string {
	return KNOWN_FIELDS.has(field) ? t(`admin.auditLog.fields.${field}`) : field;
}

function line(
	key: string,
	label: string,
	from: string | null,
	to: string,
	children: readonly AuditChangeLine[] = [],
): AuditChangeLine {
	return { key, label, from, to, children };
}

function permissionLines(change: AuditChange, t: Translate): AuditChangeLine[] {
	const { from, to } = change;
	if (!isList(from) || !isList(to)) {
		return [
			line(
				"permissions",
				fieldLabel("permissions", t),
				from === null ? null : fieldValue("permissions", from, "", t),
				fieldValue("permissions", to, "", t),
			),
		];
	}
	const before = new Set(from.map(String));
	const after = new Set(to.map(String));
	const added = to.filter((key) => !before.has(String(key)));
	const removed = from.filter((key) => !after.has(String(key)));
	const names = (keys: readonly AuditJsonValue[]) =>
		keys.map((key) => permissionName(key, t)).join(", ");
	return [
		...(added.length > 0
			? [
					line(
						"permissions-added",
						t("admin.auditLog.fields.permissionsAdded"),
						null,
						names(added),
					),
				]
			: []),
		...(removed.length > 0
			? [
					line(
						"permissions-removed",
						t("admin.auditLog.fields.permissionsRemoved"),
						null,
						names(removed),
					),
				]
			: []),
	];
}

function documentDecision(value: AuditJsonValue, t: Translate): string {
	return typeof value === "string" && DOCUMENT_DECISIONS.has(value)
		? t(`admin.drivers.documents.statuses.${value}`)
		: plain(value, t);
}

/** A Review's changes: one line per Document, its rejection reasons under it. */
function reviewLines(
	changes: readonly AuditChange[],
	t: Translate,
): AuditChangeLine[] {
	const reasonsOf = new Map<string, AuditChange>();
	for (const change of changes) {
		if (change.field.endsWith(REASONS_SUFFIX)) {
			reasonsOf.set(change.field.slice(0, -REASONS_SUFFIX.length), change);
		}
	}
	const documents = new Set(
		changes
			.filter((change) => !change.field.endsWith(REASONS_SUFFIX))
			.map((change) => change.field),
	);
	const reasonsLine = (change: AuditChange) =>
		line(
			change.field,
			t("admin.auditLog.fields.reasons"),
			null,
			plain(change.to, t),
		);
	return changes.flatMap((change) => {
		if (change.field.endsWith(REASONS_SUFFIX)) {
			const document = change.field.slice(0, -REASONS_SUFFIX.length);
			// Reasons for a Document with no decision line still show, on their own.
			return documents.has(document) ? [] : [reasonsLine(change)];
		}
		const reasons = reasonsOf.get(change.field);
		return [
			line(
				change.field,
				documentName(change.field, t),
				change.from === null ? null : documentDecision(change.from, t),
				documentDecision(change.to, t),
				reasons ? [reasonsLine(reasons)] : [],
			),
		];
	});
}

/** An event's changes as lines of text, in the order the backend sent them. */
export function describeAuditChanges(
	event: Pick<AuditEvent, "action" | "target" | "changes">,
	t: Translate,
): readonly AuditChangeLine[] {
	if (event.action === "driver.documents_reviewed") {
		return reviewLines(event.changes, t);
	}
	return event.changes.flatMap((change, index) => {
		if (change.field === "permissions") {
			return permissionLines(change, t);
		}
		const value = (raw: AuditJsonValue) =>
			fieldValue(change.field, raw, event.target.type, t);
		return [
			line(
				`${change.field}-${index}`,
				fieldLabel(change.field, t),
				change.from === null ? null : value(change.from),
				value(change.to),
			),
		];
	});
}
