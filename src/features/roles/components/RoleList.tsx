import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Role } from "../types";

/** The open Role's id, `new` for a Role not saved yet, or null for none. */
export type RoleSelection = string | null;

export const NEW_ROLE = "new";

type RoleListProps = {
	readonly roles: readonly Role[];
	readonly selection: RoleSelection;
};

const ENTRY = "flex w-full flex-col gap-1 border-s-2 px-4 py-3 text-start";
const CURRENT_ENTRY = `${ENTRY} border-foreground bg-accent`;

/** Every Role with how many Admins hold it. The open one is not a link. */
export function RoleList({ roles, selection }: RoleListProps) {
	const { t } = useTranslation();
	return (
		<ul className="divide-y divide-border">
			{roles.map((role) => {
				const body = (
					<>
						<span className="break-words text-body-md font-medium">
							{role.name}
						</span>
						<span className="text-body-md text-muted-foreground">
							{t("admin.roles.adminCount", { count: role.adminCount })}
						</span>
					</>
				);
				return (
					<li key={role.id}>
						{role.id === selection ? (
							<div aria-current="page" className={CURRENT_ENTRY}>
								{body}
							</div>
						) : (
							<Link
								to="/admin/roles/$id"
								params={{ id: role.id }}
								className={`${ENTRY} border-transparent outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50`}
							>
								{body}
							</Link>
						)}
					</li>
				);
			})}
			{selection === NEW_ROLE ? (
				<li>
					<div aria-current="page" className={CURRENT_ENTRY}>
						<span className="text-body-md font-medium">
							{t("admin.roles.newRole")}
						</span>
						<span className="text-body-md text-muted-foreground">
							{t("admin.roles.notSaved")}
						</span>
					</div>
				</li>
			) : null}
		</ul>
	);
}
