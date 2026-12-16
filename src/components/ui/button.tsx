import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import * as React from "react";

import { useMagnetic } from "@/hooks/use-magnetic";
import { cn } from "@/lib/utils";
import { ButtonProgressContent, useButtonProgress } from "./button-progress";

const primaryClasses =
	"bg-primary text-primary-foreground hover:bg-primary-hover hover:shadow-glow focus-visible:shadow-glow active:bg-primary-hover/90";

const buttonVariants = cva(
	"group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			variant: {
				// Primary call to action. The only variant with the glow (hover and
				// keyboard focus), so keep one per view. `default` is the same thing.
				primary: primaryClasses,
				default: primaryClasses,
				outline:
					"border-input bg-background text-foreground shadow-xs hover:bg-accent hover:text-accent-foreground active:bg-accent/70 aria-expanded:bg-accent aria-expanded:text-accent-foreground dark:bg-input/30 dark:hover:bg-input/50",
				secondary:
					"bg-secondary text-secondary-foreground hover:bg-secondary/70 active:bg-secondary/55 aria-expanded:bg-secondary/70",
				ghost:
					"text-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent/70 aria-expanded:bg-accent aria-expanded:text-accent-foreground",
				destructive:
					"bg-destructive text-destructive-foreground hover:bg-destructive/85 active:bg-destructive/75 focus-visible:border-destructive focus-visible:ring-destructive/30 dark:focus-visible:ring-destructive/40",
				link: "text-foreground underline underline-offset-4 hover:text-muted-foreground active:text-muted-foreground/80",
			},
			size: {
				default:
					"h-9 gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
				xs: "h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3",
				sm: "h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5",
				lg: "h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
				icon: "size-9",
				"icon-xs":
					"size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
				"icon-sm":
					"size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md",
				"icon-lg": "size-10",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

type ButtonProps = React.ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & {
		asChild?: boolean;
		/**
		 * Magnetic button: leans toward a nearby pointer. Only for the single
		 * main primary button of a page header or empty state (DESIGN.md).
		 */
		magnetic?: boolean;
	};

function Button({
	loading,
	success,
	...props
}: ButtonProps & {
	/**
	 * Button to progress: true while the button's request runs. The button
	 * narrows to a spinner and disables itself. Pass it from the first render
	 * (false when idle) on every button that sends a request.
	 */
	loading?: boolean;
	/** Read when `loading` turns off: true shows a brief ✓; otherwise the label returns at once (the request's error toast is the failure signal). */
	success?: boolean;
}) {
	if (loading === undefined || props.asChild) return <BaseButton {...props} />;
	return <ProgressButton loading={loading} success={success} {...props} />;
}

function ProgressButton({
	loading,
	success = false,
	ref,
	disabled,
	className,
	children,
	...props
}: ButtonProps & { loading: boolean; success?: boolean }) {
	const ownRef = React.useRef<HTMLButtonElement>(null);
	const progress = useButtonProgress(ownRef, loading, success);
	const setRef = React.useCallback(
		(node: HTMLButtonElement | null) => attachRefs(node, ownRef, ref),
		[ref],
	);
	const busy = loading || progress !== "idle";

	return (
		<BaseButton
			ref={setRef}
			disabled={disabled || busy}
			aria-busy={progress === "pending" || undefined}
			data-progress={progress}
			// Disabled while busy, but the spinner and ✓ stay at full strength.
			className={cn(busy && "disabled:opacity-100", className)}
			{...props}
		>
			<ButtonProgressContent progress={progress}>
				{children}
			</ButtonProgressContent>
		</BaseButton>
	);
}

function BaseButton({
	className,
	variant = "default",
	size = "default",
	asChild = false,
	magnetic = false,
	ref,
	...props
}: ButtonProps) {
	const Comp = asChild ? Slot.Root : "button";
	const magneticRef = useMagnetic<HTMLButtonElement>(magnetic);
	const composedRef = React.useCallback(
		(node: HTMLButtonElement | null) => attachRefs(node, ref, magneticRef),
		[ref, magneticRef],
	);

	return (
		<Comp
			data-slot="button"
			data-variant={variant}
			data-size={size}
			data-magnetic={magnetic || undefined}
			ref={composedRef}
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	);
}

/**
 * Points every ref at `node` and returns the ref cleanup (React 19) that lets
 * them all go: a callback ref's own cleanup, else a call with null.
 */
function attachRefs<T>(
	node: T | null,
	...refs: (React.Ref<T> | undefined)[]
): () => void {
	const releases = refs.map((ref) => {
		if (typeof ref === "function") {
			const release = ref(node);
			return typeof release === "function" ? release : () => ref(null);
		}
		if (ref) ref.current = node;
		return () => {
			if (ref) ref.current = null;
		};
	});
	return () => {
		for (const release of releases) release();
	};
}

export { Button, buttonVariants };
