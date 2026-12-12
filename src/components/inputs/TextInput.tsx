import { EyeIcon, EyeOffIcon } from "lucide-react";
import { HTMLInputTypeAttribute, useState } from "react";
import { useTranslation } from "react-i18next";
import { twMerge } from "tailwind-merge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dir } from "@/types";

const autoFillStyles = `
	text-foreground
	caret-foreground
	bg-background
	[&:-webkit-autofill]:bg-background!
	[&:-webkit-autofill]:border-[var(--ring-auto-fill)]!
	[&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_color-mix(in_oklab,var(--input)_2%,var(--background))]!
	[&:-webkit-autofill]:[-webkit-text-fill-color:var(--foreground)]!
`;

/** The small mono caps field label of panels and dialogs, as a `labelClassName`. */
export const CAPS_LABEL_CLASSES = "text-label-caps text-muted-foreground";

export type TextInputProps = {
	name?: string;
	value: string;
	setValue?: (val: string) => void;
	onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
	onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
	onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
	onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
	type?: HTMLInputTypeAttribute;
	autoComplete?: React.InputHTMLAttributes<HTMLInputElement>["autoComplete"];
	label?: string;
	placeholder?: string;
	icon?: React.ReactNode;
	isPassword?: boolean;
	enableAutofill?: boolean;
	className?: string;
	inputClassName?: string;
	labelClassName?: string;
	/** Helper text under the field; replaced by the error when there is one. */
	hint?: string;
	error?: string;
	dir?: Dir | "auto";
	disabled?: boolean;
	/** For a field that is the reason the Admin came here. */
	autoFocus?: boolean;
	maxLength?: number;
	/** Shows a required marker next to the label. Validation stays with the form. */
	required?: boolean;
	isTextArea?: boolean;
	textAreaClassName?: string;
};

const TextInput = ({
	name,
	value,
	setValue,
	onChange,
	onBlur,
	onFocus,
	onKeyDown,
	type = "text",
	autoComplete,
	label,
	placeholder,
	icon,
	isPassword,
	enableAutofill,
	className,
	inputClassName,
	labelClassName,
	hint,
	error,
	dir = "ltr",
	disabled,
	autoFocus,
	maxLength,
	required,
	isTextArea = false,
	textAreaClassName,
}: TextInputProps) => {
	const { t } = useTranslation();
	const [isPasswordShown, setIsPasswordShown] = useState(false);

	return (
		<div className={twMerge("flex flex-col gap-2", className)}>
			{label && (
				<Label htmlFor={name} className={labelClassName}>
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
			)}

			<div className="relative">
				{icon && (
					<div className="absolute inset-s-3 top-1/2 -translate-y-1/2">
						{icon}
					</div>
				)}

				{isTextArea ? (
					<Textarea
						id={name}
						name={name}
						aria-invalid={error ? true : undefined}
						aria-required={required || undefined}
						className={twMerge("h-48 min-h-12", textAreaClassName)}
						placeholder={placeholder || name}
						value={value}
						onChange={(e) => {
							e.preventDefault();
							if (onChange) onChange(e as any);
							else if (setValue) setValue(e.target.value);
						}}
						onBlur={(e) => onBlur?.(e as any)}
						onFocus={(e) => onFocus?.(e as any)}
						onKeyDown={onKeyDown as any}
					/>
				) : (
					<Input
						dir={dir}
						id={name}
						name={name}
						autoFocus={autoFocus}
						value={value}
						onChange={(e) => {
							e.preventDefault();
							if (onChange) onChange(e);
							else if (setValue) setValue(e.target.value);
						}}
						onBlur={onBlur}
						onFocus={onFocus}
						onKeyDown={onKeyDown}
						autoComplete={
							autoComplete ?? (enableAutofill ? "" : "new-password")
						}
						type={isPassword && !isPasswordShown ? "password" : type}
						placeholder={placeholder}
						className={twMerge(
							`focus-visible:outline-none focus-visible:ring-0 transition-colors ${
								icon ? "ps-10" : ""
							} ${isPassword ? "pe-10" : ""} ${
								error ? "border-destructive! focus:border-destructive!" : ""
							}`,
							inputClassName,
							autoFillStyles,
						)}
						disabled={disabled}
						maxLength={maxLength}
					/>
				)}

				{isPassword && (
					<button
						className={`absolute inset-e-4 top-1/2 -translate-y-1/2 ${disabled && "opacity-50"}`}
						onClick={() => setIsPasswordShown(!isPasswordShown)}
						type="button"
						disabled={disabled}
					>
						{isPasswordShown ? <EyeIcon size={15} /> : <EyeOffIcon size={15} />}
					</button>
				)}
			</div>

			{error ? (
				<p role="alert" className="text-body-md font-medium text-destructive">
					{t(`errors.${error}`, { defaultValue: error })}
				</p>
			) : hint ? (
				<p className="text-body-md text-muted-foreground">{hint}</p>
			) : null}
		</div>
	);
};

export default TextInput;
