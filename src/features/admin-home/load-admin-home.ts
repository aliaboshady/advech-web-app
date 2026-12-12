import type { AdminAccess } from "@/features/access/admin-access";
import { adminHasNoRoles } from "@/features/access/admin-has-no-roles";
import { listAdvertisers } from "@/features/admin/advertisers/api/list-advertisers";
import { listDrivers } from "@/features/admin/drivers/api/list-drivers";
import {
	type AdminHome,
	buildAdminHome,
	mayOpenQueue,
} from "./admin-home-data";

/**
 * Loads the pending-review counts for the queues this Admin may open.
 * An Admin with no Roles gets nothing asked for; a queue that fails to load
 * keeps its card with no count.
 */
export async function loadAdminHome(
	access: AdminAccess | null,
): Promise<AdminHome> {
	if (adminHasNoRoles(access)) return { queues: [] };
	const [advertisers, drivers] = await Promise.all([
		mayOpenQueue(access, "advertisers")
			? listAdvertisers({ page: 1, limit: 1, status: "PENDING_REVIEW" })
			: null,
		mayOpenQueue(access, "drivers")
			? listDrivers({ page: 1, limit: 1, status: "PENDING_REVIEW" })
			: null,
	]);
	return buildAdminHome({
		access,
		advertisers: advertisers?.error ? null : advertisers,
		drivers: drivers?.error ? null : drivers,
	});
}
