import { useRouteContext } from "@tanstack/react-router";
import { useFormik } from "formik";
import { MailIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import FormikTextInput from "@/components/FormikInputs/FormikTextInput";
import { CAPS_LABEL_CLASSES } from "@/components/inputs/TextInput";
import { PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/ui/button";
import { mayAdmin } from "@/features/access/may-admin";
import { FormPanel } from "@/features/campaigns/components/Forms/FormPanel";
import useRequest from "@/hooks/useRequest";
import { resolveErrorMessage } from "@/lib/error-messages";
import { handleFormikError, isErrorResponse } from "@/lib/utils";
import { validationSchema } from "@/lib/validation";
import { BackendResponse } from "@/types";
import {
	CreatedAdminInvite,
	createAdminInvite,
} from "../api/create-admin-invite";
import { buildAdminInviteRequest } from "../build-admin-invite-request";
import { AdminNoAccess } from "../components/AdminNoAccess";

const INVITE_PERMISSION = "admins:invite";

/** Shows the expiry the backend returned. Never invents a duration. */
function formatInviteExpiresAt(expiresAt: string, language: string): string {
	const parsed = new Date(expiresAt);
	if (Number.isNaN(parsed.getTime())) {
		return expiresAt;
	}
	return new Intl.DateTimeFormat(language, {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(parsed);
}

/** Invite screen. Hidden unless this Admin may invite other Admins. */
export function AdminInvitesPage() {
	const { t, i18n } = useTranslation();
	const { me } = useRouteContext({ from: "__root__" });
	const [sentInvite, setSentInvite] = useState<CreatedAdminInvite | null>(null);
	const { request, isLoading, error } = useRequest<
		{ readonly email: string },
		BackendResponse<CreatedAdminInvite>
	>(createAdminInvite, {
		showErrorToast: false,
		onSuccess: (response) => {
			if (response.data) {
				setSentInvite(response.data);
			}
		},
	});
	const formik = useFormik({
		initialValues: { email: "" },
		validationSchema: validationSchema.adminInvite,
		onSubmit: async (values) => {
			const built = buildAdminInviteRequest(values.email);
			if (!built.ok) {
				const message =
					built.reason === "email-required" ? "emailRequired" : "invalidEmail";
				formik.setFieldTouched("email", true, false);
				formik.setFieldError("email", message);
				return;
			}
			setSentInvite(null);
			try {
				await request(built.request);
			} catch (submitError) {
				handleFormikError(submitError, formik);
			}
		},
	});
	if (!mayAdmin(me?.access ?? null, INVITE_PERMISSION)) {
		return <AdminNoAccess reason="permission-denied" />;
	}
	const devToken =
		import.meta.env.DEV && sentInvite?.devToken
			? sentInvite.devToken
			: undefined;
	return (
		<PageLayout
			title={t("admin.invites.title")}
			description={t("admin.invites.description")}
		>
			<form onSubmit={formik.handleSubmit} className="w-full max-w-xl">
				<FormPanel title={t("admin.invites.formTitle")}>
					<FormikTextInput
						formik={formik}
						label={t("login.email")}
						labelClassName={CAPS_LABEL_CLASSES}
						placeholder={t("login.emailPlaceholder")}
						name="email"
						autoComplete="email"
						icon={<MailIcon size={15} />}
						required
					/>
					{isErrorResponse(error) ? (
						<p
							className="rounded-md bg-destructive-soft px-3 py-2 text-body-md text-destructive-soft-foreground"
							role="alert"
						>
							{resolveErrorMessage(error, i18n.language)}
						</p>
					) : null}
					{sentInvite ? (
						<p
							className="rounded-md bg-success-soft px-3 py-2 text-body-md text-success-soft-foreground"
							role="status"
						>
							{t("admin.invites.sent", {
								email: sentInvite.email,
								expiresAt: formatInviteExpiresAt(
									sentInvite.expiresAt,
									i18n.language,
								),
							})}
						</p>
					) : null}
					{devToken ? (
						<p className="text-body-md text-muted-foreground">
							{t("admin.invites.devToken", { token: devToken })}
						</p>
					) : null}
					<Button
						type="submit"
						className="self-end"
						disabled={!formik.isValid || isLoading}
					>
						{isLoading
							? t("admin.invites.submitting")
							: t("admin.invites.submit")}
					</Button>
				</FormPanel>
			</form>
		</PageLayout>
	);
}
