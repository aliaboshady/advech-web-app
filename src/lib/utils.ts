import { type ClassValue, clsx } from "clsx";
import { FormikHelpers } from "formik";
import { DateTime } from "luxon";
import { extendTailwindMerge } from "tailwind-merge";
import { ErrorResponse } from "@/types";

/**
 * tailwind-merge taught the app's type scale (DESIGN.md "Type"). Without it,
 * `text-label-caps` and `text-body-md` look like colours, so a colour class
 * next to them silently drops the type style.
 */
const twMerge = extendTailwindMerge({
	extend: {
		classGroups: {
			"font-size": [
				{
					text: [
						"display",
						"headline-lg",
						"headline-md",
						"body-lg",
						"body-md",
						"label-caps",
					],
				},
			],
		},
	},
});

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function isErrorResponse(error: unknown): error is ErrorResponse {
	return (
		typeof error === "object" &&
		error !== null &&
		"code" in error &&
		"message" in error &&
		"details" in error
	);
}

export function handleFormikError<T>(
	error: unknown,
	formik: FormikHelpers<T>,
	fieldNames: Record<string, string> = {},
	codeFields: Record<string, string> = {},
) {
	if (!isErrorResponse(error)) {
		return;
	}
	if (!Array.isArray(error.details)) {
		// Domain errors carry a code rather than per-field constraints.
		const field = codeFields[error.code];
		if (field) {
			formik.setFieldError(field, error.code);
		}
		return;
	}
	for (const detail of error.details) {
		const message = detail.constraints?.[0];
		if (!detail.field || !message) {
			continue;
		}
		formik.setFieldError(fieldNames[detail.field] ?? detail.field, message);
	}
}

export function getUserInitials(
	firstName?: string | null,
	lastName?: string | null,
	email?: string | null,
): string {
	if (firstName && lastName) {
		return `${firstName[0]}${lastName[0]}`.toUpperCase();
	}

	if (firstName) {
		return firstName[0].toUpperCase();
	}

	if (email) {
		return email[0].toUpperCase();
	}

	return "";
}

export function formatDate(
	date: string,
	mode: "dateTime" | "date" | "time" = "dateTime",
): string {
	if (!date) return "";
	let format = "dd MMM yyyy, hh:mm a";

	if (mode === "date") format = "dd MMM yyyy";
	else if (mode === "time") format = "hh:mm a";
	return DateTime.fromISO(date).toFormat(format);
}
