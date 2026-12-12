import { describe, expect, it, vi } from "vitest";

const apiClient = vi.hoisted(() => vi.fn(async () => ({ success: true })));
vi.mock("@/api/apiClient", () => ({ apiClient }));

const { replaceAdminRoles } = await import("./replace-admin-roles");

describe("replaceAdminRoles", () => {
	it("puts the complete set of Role ids, which may be empty", async () => {
		await replaceAdminRoles({ userId: "usr-1", roleIds: ["r-1", "r-2"] });
		expect(apiClient).toHaveBeenLastCalledWith("admin/admins/usr-1/roles", {
			method: "PUT",
			body: '{"roleIds":["r-1","r-2"]}',
		});
		await replaceAdminRoles({ userId: "usr-1", roleIds: [] });
		expect(apiClient).toHaveBeenLastCalledWith("admin/admins/usr-1/roles", {
			method: "PUT",
			body: '{"roleIds":[]}',
		});
	});
});
