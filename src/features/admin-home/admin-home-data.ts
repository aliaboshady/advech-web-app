import type { AdminAccess } from "@/features/access/admin-access";
import {
	type AdminSidebarEntry,
	adminSidebarCatalog,
} from "@/features/access/admin-sidebar";
import { mayAdmin } from "@/features/access/may-admin";

/** The part of a list response the Admin home reads. */
type ListResult = { data?: unknown[] | null; meta?: { total: number } } | null;

export type QueueId = "advertisers" | "drivers";

export type QueueCard = {
	id: QueueId;
	href: string;
	/** `null` when the list could not be loaded. */
	count: number | null;
};

export type AdminHome = { queues: QueueCard[] };

export type AdminHomeInput = {
	access: AdminAccess | null;
	/** Advertisers in `PENDING_REVIEW`; the backend does not page them. */
	advertisers: ListResult;
	/** Drivers in `PENDING_REVIEW`; only `meta.total` is needed. */
	drivers: ListResult;
};

const QUEUES: readonly { id: QueueId; sidebarId: string }[] = [
	{ id: "advertisers", sidebarId: "advertisers" },
	{ id: "drivers", sidebarId: "drivers" },
];

const entryFor = (sidebarId: string): AdminSidebarEntry | undefined =>
	adminSidebarCatalog.find((entry) => entry.id === sidebarId);

/** Whether the Admin may open this queue. Uses the sidebar's own gate. */
export function mayOpenQueue(
	access: AdminAccess | null,
	queue: QueueId,
): boolean {
	const entry = entryFor(queue);
	if (access === null || entry === undefined) return false;
	return entry.permissionKey === undefined
		? true
		: mayAdmin(access, entry.permissionKey);
}

const countOf = (result: ListResult): number | null => {
	if (result === null) return null;
	return result.meta?.total ?? result.data?.length ?? null;
};

/** The pending-review queue cards this Admin may see, with real counts. */
export function buildAdminHome(input: AdminHomeInput): AdminHome {
	const results: Record<QueueId, ListResult> = {
		advertisers: input.advertisers,
		drivers: input.drivers,
	};
	const queues = QUEUES.flatMap(({ id, sidebarId }) => {
		const entry = entryFor(sidebarId);
		if (entry === undefined || !mayOpenQueue(input.access, id)) return [];
		return [{ id, href: entry.path, count: countOf(results[id]) }];
	});
	return { queues };
}
