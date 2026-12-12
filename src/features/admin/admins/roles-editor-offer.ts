import type { AdminAccess } from "@/features/access/admin-access";
import { mayAdmin } from "@/features/access/may-admin";

/** The editor, the line saying another Admin has to do it, or nothing. */
export type RolesEditorOffer = "editor" | "own-page" | "none";

/**
 * What an Admin's page offers the viewer. Nobody may change their own Roles,
 * a Super-admin included. Both ids are User ids.
 */
export function rolesEditorOffer(
	access: AdminAccess | null,
	viewerId: string | undefined,
	adminId: string,
): RolesEditorOffer {
	if (viewerId === undefined || !mayAdmin(access, "roles:manage")) {
		return "none";
	}
	return viewerId === adminId ? "own-page" : "editor";
}
