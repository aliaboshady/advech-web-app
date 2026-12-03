import { useRouter } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

/** Switches between English and Arabic, and the document direction with it. */
export function useLanguageToggle() {
	const router = useRouter();
	const { i18n, t } = useTranslation();
	const isArabic = i18n.language === "ar";

	const toggle = async () => {
		const language = isArabic ? "en" : "ar";
		await i18n.changeLanguage(language);
		await router.invalidate();
		document.documentElement.lang = language;
		document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
	};

	return {
		toggle,
		/** The language it switches to, written in that language. */
		targetLabel: isArabic ? t("common.english") : t("common.arabic"),
		targetLang: isArabic ? "en" : "ar",
	};
}
