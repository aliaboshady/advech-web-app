import { FlaskConicalIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

/** Marks a stat whose numbers are made up until its backend issue ships. */
export function SampleBadge() {
	const { t } = useTranslation();
	return (
		<Badge variant="warning">
			<FlaskConicalIcon aria-hidden="true" />
			{t("dashboard.sample.badge")}
		</Badge>
	);
}

/** Names the backend issue a sample stat waits on. */
export function WaitsOn({ issue }: { issue: number }) {
	const { t } = useTranslation();
	return (
		<p className="text-body-md text-muted-foreground">
			{t("dashboard.sample.waitsOn", { issue })}
		</p>
	);
}
