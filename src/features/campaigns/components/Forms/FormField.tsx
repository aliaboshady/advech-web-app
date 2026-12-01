import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { twMerge } from "tailwind-merge";
import { CAPS_LABEL_CLASSES } from "@/components/inputs/TextInput";
import { Label } from "@/components/ui/label";
import { FieldMessage } from "./FieldMessage";

type Props = {
	label: string;
	/** Id of the control the label belongs to. Omit for a group of controls. */
	htmlFor?: string;
	/** Helper text under the control; replaced by the error when there is one. */
	hint?: string;
	error?: string;
	/** Shows the same required marker as a TextInput label. */
	required?: boolean;
	/** Span both columns of the section. */
	wide?: boolean;
	/** Small uppercase mono label (`text-label-caps`), as in panels. */
	caps?: boolean;
	/** Shown at the end of the label row, e.g. the current value. */
	aside?: ReactNode;
	className?: string;
	children: ReactNode;
};

/**
 * Label, control, helper text and error for fields that are not a TextInput
 * (dropdowns, pickers, button groups). Looks the same as a TextInput field.
 */
export function FormField({
	label,
	htmlFor,
	hint,
	error,
	required = false,
	wide = false,
	caps = false,
	aside,
	className,
	children,
}: Props) {
	const { t } = useTranslation();
	const labelElement = (
		<Label htmlFor={htmlFor} className={caps ? CAPS_LABEL_CLASSES : undefined}>
			{label}
			{required ? (
				<>
					<span aria-hidden="true" className="text-destructive">
						*
					</span>
					<span className="sr-only">{t("common.required")}</span>
				</>
			) : null}
		</Label>
	);
	return (
		<div
			className={twMerge(
				"flex min-w-0 flex-col gap-2",
				wide && "@md/formSection:col-span-2",
				className,
			)}
		>
			{aside ? (
				<div className="flex items-center justify-between gap-3">
					{labelElement}
					{aside}
				</div>
			) : (
				labelElement
			)}
			{children}
			{error ? (
				<FieldMessage message={error} />
			) : hint ? (
				<p className="text-body-md text-muted-foreground">{hint}</p>
			) : null}
		</div>
	);
}
