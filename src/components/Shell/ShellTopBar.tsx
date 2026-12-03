import { Moon, SunMedium } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useLanguageToggle } from "@/hooks/use-language-toggle";
import { useThemeToggle } from "@/hooks/use-theme-toggle";
import type { ShellNavGroup, ShellNavItem } from "./shell-nav";

/** Sidebar trigger, where you are (group / page), then theme and language. */
export function ShellTopBar({
	current,
}: {
	current: { group: ShellNavGroup; item: ShellNavItem } | null;
}) {
	const { t } = useTranslation();
	return (
		<header className="glass sticky top-0 z-50 flex h-14 items-center gap-3 border-b px-3">
			<SidebarTrigger />
			<span className="h-5 w-px bg-border" aria-hidden />
			{current ? (
				<nav
					aria-label={t("common.breadcrumb")}
					className="flex min-w-0 items-center gap-2"
				>
					{current.group.labelKey ? (
						<>
							<span className="hidden text-label-caps text-muted-foreground sm:inline">
								{t(current.group.labelKey)}
							</span>
							<span
								className="hidden text-muted-foreground sm:inline"
								aria-hidden
							>
								/
							</span>
						</>
					) : null}
					<span
						aria-current="page"
						className="truncate text-body-md font-medium"
					>
						{t(current.item.labelKey)}
					</span>
				</nav>
			) : null}
			<div className="ms-auto flex items-center gap-1">
				<ThemeButton />
				<LanguageButton />
			</div>
		</header>
	);
}

function ThemeButton() {
	const theme = useThemeToggle();
	return (
		<Button
			type="button"
			variant="ghost"
			size="icon"
			onClick={theme.toggle}
			aria-label={theme.actionLabel}
			aria-pressed={theme.isDark}
			className="text-muted-foreground hover:text-foreground"
		>
			{theme.isDark ? <SunMedium aria-hidden /> : <Moon aria-hidden />}
		</Button>
	);
}

function LanguageButton() {
	const language = useLanguageToggle();
	return (
		<Button
			type="button"
			variant="ghost"
			lang={language.targetLang}
			onClick={() => void language.toggle()}
			className="px-3 text-body-md text-muted-foreground hover:text-foreground"
		>
			{language.targetLabel}
		</Button>
	);
}
