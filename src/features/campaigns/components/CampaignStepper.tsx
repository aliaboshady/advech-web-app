import { Link } from "@tanstack/react-router";
import { CheckIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import type { getCampaignSteps } from "../campaign-steps";

type Props = {
	steps: ReturnType<typeof getCampaignSteps>;
	/** Without it no step links anywhere (an unsaved Campaign). */
	campaignId?: string;
};

const CIRCLE_CLASSES = {
	done: "border-success bg-success text-success-foreground",
	current: "border-primary bg-primary/10 text-foreground",
	"has-gaps": "border-warning bg-warning-soft text-warning-soft-foreground",
	locked:
		"border-dashed border-muted-foreground bg-background text-muted-foreground",
};

/** The numbered steps of the Campaign flow: 1 Identity to 4 Review. */
export function CampaignStepper({ steps, campaignId }: Props) {
	const { t } = useTranslation();

	return (
		<nav aria-label={t("campaigns.tabs.label")}>
			<ol className="mx-auto flex w-full max-w-2xl">
				{steps.map(({ step, state }, index) => {
					const content = (
						<>
							{/* Opaque backing, so the connector does not show through a tint. */}
							<span className="rounded-full bg-background">
								<span
									className={cn(
										"flex size-10 items-center justify-center rounded-full border-2 text-body-md font-semibold",
										CIRCLE_CLASSES[state],
									)}
								>
									{state === "done" ? (
										<CheckIcon aria-hidden="true" className="size-5" />
									) : (
										index + 1
									)}
								</span>
							</span>
							<span
								className={cn(
									"max-w-full text-center text-body-md wrap-break-word",
									state === "current" && "font-semibold",
									state === "locked" && "text-muted-foreground",
								)}
							>
								{t(`campaigns.tabs.${step}`)}
							</span>
							<span className="sr-only">
								{t(`campaigns.tabs.states.${state}`)}
							</span>
						</>
					);
					const className =
						"relative flex w-full flex-col items-center gap-2 rounded-md py-1";
					return (
						<li
							key={step}
							data-state={state}
							className="relative flex min-w-0 flex-1"
						>
							{index > 0 && (
								<span
									aria-hidden="true"
									className="absolute end-1/2 top-6 w-full border-t border-dashed border-border"
								/>
							)}
							{campaignId && state !== "current" && state !== "locked" ? (
								<Link
									to={`/campaigns/$id/${step}`}
									params={{ id: campaignId }}
									className={cn(
										className,
										"outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50",
									)}
								>
									{content}
								</Link>
							) : (
								<span
									aria-current={state === "current" ? "step" : undefined}
									className={className}
								>
									{content}
								</span>
							)}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
