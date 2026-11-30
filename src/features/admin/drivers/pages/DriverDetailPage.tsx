import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";

/** Placeholder until the Driver page lands; the queue links here. */
export function DriverDetailPage() {
	const { t } = useTranslation();
	return (
		<PageLayout
			breadcrumbs={[
				{ label: t("admin.drivers.title"), link: "/admin/drivers" },
				{ label: t("admin.drivers.detail.title") },
			]}
			description={t("admin.drivers.detail.comingSoon")}
			className="gap-section"
		>
			<div>
				<Button asChild variant="outline">
					<Link to="/admin/drivers">
						<ArrowLeftIcon className="rtl:rotate-180" aria-hidden="true" />
						{t("admin.drivers.detail.backToQueue")}
					</Link>
				</Button>
			</div>
		</PageLayout>
	);
}
