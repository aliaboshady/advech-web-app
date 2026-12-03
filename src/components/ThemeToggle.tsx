import { Moon, SunMedium } from "lucide-react";
import { useThemeToggle } from "@/hooks/use-theme-toggle";
import { Button } from "./ui/button";

export function ThemeToggle() {
	const theme = useThemeToggle();

	return (
		<Button
			type="button"
			variant="outline"
			size="sm"
			aria-label={theme.actionLabel}
			aria-pressed={theme.isDark}
			onClick={theme.toggle}
			className="inline-flex items-center gap-2 rounded-full"
		>
			{theme.isDark ? (
				<SunMedium className="size-4" />
			) : (
				<Moon className="size-4" />
			)}
			<span className="hidden sm:inline">{theme.targetLabel}</span>
		</Button>
	);
}
