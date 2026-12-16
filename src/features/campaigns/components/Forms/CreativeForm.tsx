import { useRouter } from "@tanstack/react-router";
import { ImageIcon, UploadIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import FileUploadDropzone from "@/components/FileDropzone";
import { Button } from "@/components/ui/button";
import useRequest from "@/hooks/useRequest";
import i18n from "@/i18n";
import { resolveErrorMessage } from "@/lib/error-messages";
import { isErrorResponse } from "@/lib/utils";
import { confirmCreative } from "../../api/confirm-creative";
import { createCreativeUploadIntent } from "../../api/create-creative-upload-intent";
import { deleteCreative } from "../../api/delete-creative";
import { putCreativeFile } from "../../api/put-creative-file";
import {
	CREATIVE_FILE_ACCEPT,
	CREATIVE_VIDEO_MAX_BYTES,
	CreativeFileError,
	CreativeFileErrorReason,
	gateCreativeFile,
	isVideoContentType,
} from "../../creative-limits";
import { isCampaignEditable } from "../../is-campaign-editable";
import { measureCreativeFile } from "../../measure-creative";
import { CampaignCreative, CampaignStatus } from "../../types";
import {
	CreativeUploadClient,
	uploadCampaignCreative,
} from "../../upload-campaign-creative";
import { FormPanel } from "./FormPanel";

const creativeUploadClient: CreativeUploadClient = {
	deleteCreative,
	createUploadIntent: createCreativeUploadIntent,
	putCreativeFile,
	confirmCreative,
};

const FAILURE_MESSAGES = {
	"unsupported-type": "campaigns.creative.unsupportedType",
	"too-large": "campaigns.creative.tooLarge",
	unreadable: "campaigns.creative.unreadable",
	"upload-failed": "campaigns.creative.uploadFailed",
} as const satisfies Record<CreativeFileErrorReason, string>;

type Props = {
	campaignId: string;
	creative: CampaignCreative | null;
	status: CampaignStatus;
};

function CreativePreview({ creative }: { creative: CampaignCreative }) {
	if (!creative.previewUrl) {
		return (
			<p className="text-body-md text-muted-foreground">
				{creative.originalFilename}
			</p>
		);
	}
	if (isVideoContentType(creative.contentType)) {
		return (
			<video
				src={creative.previewUrl}
				controls
				className="max-h-64 w-full rounded-md bg-muted"
			>
				<track kind="captions" />
			</video>
		);
	}
	return (
		<img
			src={creative.previewUrl}
			alt={creative.originalFilename}
			className="max-h-64 w-full rounded-md bg-muted object-contain"
		/>
	);
}

export function CreativeForm({
	campaignId,
	creative: initialCreative,
	status,
}: Props) {
	const { t } = useTranslation();
	const router = useRouter();
	const isEditable = isCampaignEditable(status);
	const [creative, setCreative] = useState<CampaignCreative | null>(
		initialCreative,
	);
	const [file, setFile] = useState<File | null>(null);
	const [fileError, setFileError] = useState("");
	const {
		request: requestUpload,
		isLoading: isSaving,
		isSuccess: isSaved,
	} = useRequest<File, CampaignCreative>(
		async (next) => {
			const measured = await measureCreativeFile(next);
			return uploadCampaignCreative(creativeUploadClient, {
				...measured,
				file: next,
				campaignId,
				existingCreativeId: creative?.id ?? null,
				onExistingCreativeRemoved: () => setCreative(null),
			});
		},
		// Creative file errors need their own translated messages; see reportFailure.
		{ showErrorToast: false },
	);
	const selectFile = (next: File | null): void => {
		setFileError("");
		if (!next) {
			setFile(null);
			return;
		}
		const gate = gateCreativeFile(next);
		if (!gate.accepted) {
			const message = t(FAILURE_MESSAGES[gate.reason]);
			setFileError(message);
			toast.error(message);
			return;
		}
		setFile(next);
	};
	const reportFailure = (error: unknown): void => {
		const message =
			error instanceof CreativeFileError
				? t(FAILURE_MESSAGES[error.reason])
				: isErrorResponse(error)
					? resolveErrorMessage(error, i18n.language)
					: t("campaigns.creative.uploadFailed");
		setFileError(message);
		toast.error(message);
	};
	const saveAndContinue = async (): Promise<void> => {
		if (isSaving) {
			return;
		}
		setFileError("");
		try {
			if (file) {
				const saved = await requestUpload(file);
				setCreative(saved);
				setFile(null);
			}
			await router.navigate({
				to: "/campaigns/$id/review",
				params: { id: campaignId },
			});
		} catch (error) {
			reportFailure(error);
		}
	};
	const goBack = (): void => {
		router.navigate({
			to: "/campaigns/$id/targeting",
			params: { id: campaignId },
		});
	};
	return (
		<div className="flex w-full flex-col gap-section">
			{creative ? (
				<FormPanel
					title={t("campaigns.creative.currentTitle")}
					description={creative.originalFilename}
					icon={<ImageIcon className="size-5" />}
				>
					<CreativePreview creative={creative} />
				</FormPanel>
			) : null}
			<FormPanel
				title={
					creative
						? t("campaigns.creative.replaceTitle")
						: t("campaigns.creative.uploadTitle")
				}
				description={t("campaigns.creative.hint")}
				icon={<UploadIcon className="size-5" />}
			>
				<FileUploadDropzone
					file={file}
					setFile={selectFile}
					accept={CREATIVE_FILE_ACCEPT}
					maxSize={CREATIVE_VIDEO_MAX_BYTES}
					isUploading={isSaving}
					disabled={!isEditable}
					error={fileError}
				/>
			</FormPanel>
			{isEditable ? (
				<div className="sticky bottom-0 z-10 -mx-page -mb-page flex flex-col-reverse justify-between gap-2 border-t border-border bg-background px-page py-3 sm:flex-row">
					<Button
						type="button"
						variant="secondary"
						className="w-full sm:w-fit"
						onClick={goBack}
					>
						{t("campaigns.creative.back")}
					</Button>
					<Button
						type="button"
						className="w-full sm:w-fit"
						loading={isSaving}
						success={isSaved}
						onClick={() => {
							saveAndContinue().catch(() => {});
						}}
					>
						{t("campaigns.creative.saveAndContinue")}
					</Button>
				</div>
			) : null}
		</div>
	);
}
