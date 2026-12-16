import { Link } from "@tanstack/react-router";
import { CheckIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
	GLIDE_CONTAINER_CLASSES,
	GlideIndicator,
	glideItem,
	useGlide,
} from "@/components/Glide/GlideIndicator";
import { cn } from "@/lib/utils";
import type { getCampaignSteps } from "../campaign-steps";

type Props = {
	steps: ReturnType<typeof getCampaignSteps>;
	/** Without it no step links anywhere (an unsaved Campaign). */
	campaignId?: string;
};

const CIRCLE_CLASSES = {
	done: "border-success bg-success text-success-foreground",
	// The glide indicator draws the current step's ring and tint.
	current: "border-transparent text-foreground",
	"has-gaps": "border-warning bg-warning-soft text-warning-soft-foreground",
	locked:
		"border-dashed border-muted-foreground bg-background text-muted-foreground",
};

/**
 * The numbered steps of the Campaign flow: 1 Identity to 4 Review. The current
 * step's highlight glides to the new step while the stepper stays mounted.
 */
export function CampaignStepper({ steps, campaignId }: Props) {
	const { t } = useTranslation();
	const current = steps.find(({ state }) => state === "current")?.step;
	const glide = useGlide<HTMLElement>(current ?? null);

	return (
		<nav
			ref={glide.containerRef}
			aria-label={t("campaigns.tabs.label")}
			className={GLIDE_CONTAINER_CLASSES}
		>
			{/* Opaque, tinted inside: it passes over the connectors. */}
			<GlideIndicator
				glide={glide}
				className="rounded-full border-2 border-primary bg-background after:absolute after:inset-0 after:rounded-full after:bg-primary/10"
			/>
			<ol className="mx-auto flex w-full max-w-2xl">
				{steps.map(({ step, state }, index) => {
					const content = (
						<>
							{/* Opaque backing, so the connector does not show through a tint;
							    the current step's comes from the glide indicator. */}
							<span
								className={cn(
									"rounded-full",
									state !== "current" && "bg-background",
								)}
							>
								<span
									{...glideItem(step)}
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
									// Under the glide indicator, which passes over it.
									className="absolute end-1/2 top-6 -z-20 w-full border-t border-dashed border-border"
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
