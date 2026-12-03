import { useLanguageToggle } from "@/hooks/use-language-toggle";
import { Button } from "./ui/button";

export function LanguageToggle() {
	const language = useLanguageToggle();

	return (
		<Button
			type="button"
			variant="outline"
			size="sm"
			lang={language.targetLang}
			onClick={() => void language.toggle()}
		>
			{language.targetLabel}
		</Button>
	);
}
