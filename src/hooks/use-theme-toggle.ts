import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { isDarkTheme, THEME_STORAGE_KEY } from "@/lib/theme";

/** Light/dark state, kept on <html> and in storage. */
export function useThemeToggle() {
	const { t } = useTranslation();
	const [isDark, setIsDark] = useState(() =>
		isDarkTheme(localStorage.getItem(THEME_STORAGE_KEY)),
	);

	useEffect(() => {
		document.documentElement.classList.toggle("dark", isDark);
		localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
	}, [isDark]);

	return {
		isDark,
		toggle: () => setIsDark((current) => !current),
		/** What pressing it does, for the accessible name. */
		actionLabel: isDark
			? t("common.switchToLightMode")
			: t("common.switchToDarkMode"),
		/** The theme it switches to, as a short visible label. */
		targetLabel: isDark ? t("common.lightMode") : t("common.darkMode"),
	};
}
