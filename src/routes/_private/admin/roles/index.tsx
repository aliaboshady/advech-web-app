import { createFileRoute, redirect } from "@tanstack/react-router";

/** Wide enough to show the list and a Role side by side beside the sidebar (Tailwind `lg`). */
const TWO_PANES = "(min-width: 1024px)";

export const Route = createFileRoute("/_private/admin/roles/")({
	beforeLoad: ({ context }) => {
		const first = context.roles.at(0);
		if (first && window.matchMedia?.(TWO_PANES).matches) {
			throw redirect({
				to: "/admin/roles/$id",
				params: { id: first.id },
				replace: true,
			});
		}
	},
});
