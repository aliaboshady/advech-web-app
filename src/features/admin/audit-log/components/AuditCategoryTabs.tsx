import { Tabs } from "radix-ui";
import { useTranslation } from "react-i18next";
import { AUDIT_CATEGORIES, type AuditCategory } from "../types";

const ALL = "all";

type Props = {
	readonly category: AuditCategory | undefined;
	readonly onChange: (category: AuditCategory | undefined) => void;
	/** The timeline, shown as the selected tab's panel. */
	readonly children: React.ReactNode;
};

/**
 * All, then one tab per category. Arrow keys move between tabs; Enter or Space
 * picks one, so passing over a tab does not reload the list.
 */
export function AuditCategoryTabs({ category, onChange, children }: Props) {
	const { t } = useTranslation();
	const value = category ?? ALL;
	const tabs = [ALL, ...AUDIT_CATEGORIES] as const;
	return (
		<Tabs.Root
			value={value}
			activationMode="manual"
			onValueChange={(next) =>
				onChange(AUDIT_CATEGORIES.find((known) => known === next))
			}
			className="flex flex-col gap-section"
		>
			<Tabs.List
				aria-label={t("admin.auditLog.categories.label")}
				className="flex overflow-x-auto border-b border-border"
			>
				{tabs.map((tab) => (
					<Tabs.Trigger
						key={tab}
						value={tab}
						className="relative min-w-fit flex-1 px-4 py-2.5 text-body-md whitespace-nowrap text-muted-foreground outline-none after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground after:opacity-0 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=active]:font-medium data-[state=active]:text-foreground data-[state=active]:after:opacity-100"
					>
						{t(`admin.auditLog.categories.${tab}`)}
					</Tabs.Trigger>
				))}
			</Tabs.List>
			<Tabs.Content value={value} className="outline-none">
				{children}
			</Tabs.Content>
		</Tabs.Root>
	);
}
