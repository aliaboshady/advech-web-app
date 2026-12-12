import { describe, expect, it } from "vitest";
import { describeAuditChanges, type Translate } from "./audit-changes";
import type { AuditChange, AuditEvent } from "./types";

/** Echoes the key, so a test can see what was translated. */
const t: Translate = (key, options) =>
	options ? `${key}(${JSON.stringify(options)})` : key;

function event(
	action: string,
	changes: AuditChange[],
	targetType = "advertiser",
): Pick<AuditEvent, "action" | "target" | "changes"> {
	return {
		action,
		target: { type: targetType, id: "t-1", label: "Acme" },
		changes,
	};
}

const lines = (...args: Parameters<typeof event>) =>
	describeAuditChanges(event(...args), t).map(
		({ label, from, to, children }) => ({
			label,
			from,
			to,
			children: children.map((child) => [child.label, child.from, child.to]),
		}),
	);

describe("describeAuditChanges", () => {
	it("shows an Advertiser's statuses by their translated names", () => {
		expect(
			lines("advertiser.suspended", [
				{ field: "status", from: "APPROVED", to: "SUSPENDED" },
			]),
		).toEqual([
			{
				label: "admin.auditLog.fields.status",
				from: "admin.advertisers.statuses.APPROVED",
				to: "admin.advertisers.statuses.SUSPENDED",
				children: [],
			},
		]);
	});

	it("shows a Driver's statuses by the Driver names", () => {
		const [line] = lines(
			"driver.approved",
			[{ field: "status", from: "PENDING_REVIEW", to: "APPROVED" }],
			"driver",
		);
		expect(line.from).toBe("admin.drivers.statuses.PENDING_REVIEW");
		expect(line.to).toBe("admin.drivers.statuses.APPROVED");
	});

	it("keeps a status it does not know as written", () => {
		const [line] = lines("advertiser.approved", [
			{ field: "status", from: "PENDING_REVIEW", to: "ON_HOLD" },
		]);
		expect(line.to).toBe("ON_HOLD");
	});

	it("names the Roles in a Role set, not their ids", () => {
		expect(
			lines(
				"admin.roles_replaced",
				[
					{
						field: "roles",
						from: [{ id: "r-1", name: "Member" }],
						to: [
							{ id: "r-2", name: "Reviewer" },
							{ id: "r-3", name: "Support" },
						],
					},
				],
				"admin",
			),
		).toEqual([
			{
				label: "admin.auditLog.fields.roles",
				from: "Member",
				to: "Reviewer, Support",
				children: [],
			},
		]);
	});

	it("says an empty Role set is none", () => {
		const [line] = lines(
			"admin.role_assigned",
			[{ field: "roles", from: [], to: [{ id: "r-2", name: "Reviewer" }] }],
			"admin",
		);
		expect(line.from).toBe("admin.auditLog.values.none");
		expect(line.to).toBe("Reviewer");
	});

	it("names who held a deleted Role", () => {
		const [line] = lines(
			"role.deleted",
			[
				{
					field: "holders",
					from: [
						{ id: "u-1", name: "Sara Ali" },
						{ id: "u-2", name: "omar@example.com" },
					],
					to: [],
				},
			],
			"role",
		);
		expect(line).toEqual({
			label: "admin.auditLog.fields.holders",
			from: "Sara Ali, omar@example.com",
			to: "admin.auditLog.values.none",
			children: [],
		});
	});

	it("splits a Permission list into what was added and what was removed", () => {
		expect(
			lines(
				"role.updated",
				[
					{
						field: "permissions",
						from: ["drivers:read", "roles:manage"],
						to: ["drivers:read", "audit:read", "future:key"],
					},
				],
				"role",
			),
		).toEqual([
			{
				label: "admin.auditLog.fields.permissionsAdded",
				from: null,
				to: "admin.roles.permission.auditRead.name, future:key",
				children: [],
			},
			{
				label: "admin.auditLog.fields.permissionsRemoved",
				from: null,
				to: "admin.roles.permission.rolesManage.name",
				children: [],
			},
		]);
	});

	it("lists a new Role's Permissions as its only value", () => {
		expect(
			lines(
				"role.created",
				[
					{ field: "name", from: null, to: "Support" },
					{ field: "permissions", from: null, to: ["drivers:read"] },
				],
				"role",
			),
		).toEqual([
			{
				label: "admin.auditLog.fields.name",
				from: null,
				to: "Support",
				children: [],
			},
			{
				label: "admin.auditLog.fields.permissions",
				from: null,
				to: "admin.roles.permission.driversRead.name",
				children: [],
			},
		]);
	});

	it("shows each reviewed Document with its decision and rejection reasons under it", () => {
		expect(
			lines(
				"driver.documents_reviewed",
				[
					{ field: "NATIONAL_ID_FRONT", from: null, to: "APPROVED" },
					{ field: "BANK_INFO", from: "APPROVED", to: "REJECTED" },
					{
						field: "BANK_INFO.reasons",
						from: null,
						to: ["image-unreadable", "document-expired"],
					},
					{ field: "PET_PERMIT", from: null, to: "REJECTED" },
				],
				"driver",
			),
		).toEqual([
			{
				label: "admin.drivers.documents.names.NATIONAL_ID_FRONT",
				from: null,
				to: "admin.drivers.documents.statuses.APPROVED",
				children: [],
			},
			{
				label: "admin.drivers.documents.names.BANK_INFO",
				from: "admin.drivers.documents.statuses.APPROVED",
				to: "admin.drivers.documents.statuses.REJECTED",
				children: [
					[
						"admin.auditLog.fields.reasons",
						null,
						"image-unreadable, document-expired",
					],
				],
			},
			{
				label: "PET_PERMIT",
				from: null,
				to: "admin.drivers.documents.statuses.REJECTED",
				children: [],
			},
		]);
	});

	it("shows only the new value when something was created", () => {
		const [line] = lines(
			"objective.created",
			[{ field: "description", from: null, to: "Brand reach" }],
			"objective",
		);
		expect(line.from).toBeNull();
		expect(line.to).toBe("Brand reach");
	});

	it("joins lists and says yes or no for booleans", () => {
		expect(
			lines(
				"rejection_reason.retired",
				[{ field: "active", from: true, to: false }],
				"rejection_reason",
			)[0],
		).toMatchObject({
			from: "admin.auditLog.values.yes",
			to: "admin.auditLog.values.no",
		});
		expect(
			lines(
				"schedule_preset.updated",
				[{ field: "days", from: [1, 2], to: [6, 7] }],
				"schedule_preset",
			)[0],
		).toMatchObject({
			from: "admin.lookups.days.monday, admin.lookups.days.tuesday",
			to: "admin.lookups.days.saturday, admin.lookups.days.sunday",
		});
	});

	it("names a Rejection reason's document types, or all of them when none", () => {
		expect(
			lines(
				"rejection_reason.updated",
				[
					{
						field: "documentTypeKeys",
						from: [],
						to: ["BANK_INFO", "OTHER_DOC"],
					},
				],
				"rejection_reason",
			)[0],
		).toMatchObject({
			from: "admin.rejectionReasons.allDocumentTypes",
			to: "admin.drivers.documents.names.BANK_INFO, OTHER_DOC",
		});
	});

	it("says none for a value that was cleared", () => {
		const [line] = lines(
			"role.updated",
			[{ field: "description", from: "Old words", to: null }],
			"role",
		);
		expect(line.to).toBe("admin.auditLog.values.none");
	});

	it("shows a field it does not know by its key and its value as written", () => {
		expect(
			lines("campaign.paused", [
				{ field: "budget", from: 10, to: { amount: "20.00" } },
				{ field: "tags", from: ["a", "b"], to: [] },
			]),
		).toEqual([
			{ label: "budget", from: "10", to: '{"amount":"20.00"}', children: [] },
			{
				label: "tags",
				from: "a, b",
				to: "admin.auditLog.values.none",
				children: [],
			},
		]);
	});

	it("gives nothing for an event with no changes", () => {
		expect(lines("admin.login_succeeded", [], "admin")).toEqual([]);
	});
});
