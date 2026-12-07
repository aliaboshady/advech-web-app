import { ExternalLinkIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { displayText } from "../driver-display";
import { DocumentContent, DocumentField } from "../driver-review-rules";

type DriverDocumentContentProps = {
	readonly content: DocumentContent;
	readonly documentName: string;
};

/** What the Driver submitted for one Document, shown in place. */
export function DriverDocumentContent({
	content,
	documentName,
}: DriverDocumentContentProps) {
	if (content === null) {
		return null;
	}
	if (content.kind === "file") {
		// A new link after a reload gets a fresh attempt at showing the image.
		return (
			<DriverDocumentFile
				key={content.url}
				url={content.url}
				documentName={documentName}
			/>
		);
	}
	if (content.kind === "signature") {
		return (
			<DriverSignature
				viewBox={content.viewBox}
				paths={content.paths}
				documentName={documentName}
			/>
		);
	}
	return <DriverDocumentFields fields={content.fields} />;
}

/** The strokes the Driver drew on the app's signing pad, redrawn at the pad's proportions. */
function DriverSignature({
	viewBox,
	paths,
	documentName,
}: {
	readonly viewBox: string;
	readonly paths: readonly string[];
	readonly documentName: string;
}) {
	const { t } = useTranslation();
	return (
		<div className="w-full max-w-md overflow-hidden rounded-md border border-border bg-muted p-2 text-foreground">
			<svg
				role="img"
				aria-label={t("admin.drivers.detail.signatureAlt", {
					name: documentName,
				})}
				viewBox={viewBox}
				className="h-auto w-full"
			>
				{paths.map((path, index) => (
					<path
						// Strokes never reorder, so their place is a stable key.
						key={index}
						d={path}
						fill="none"
						stroke="currentColor"
						strokeWidth={2.5}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				))}
			</svg>
		</div>
	);
}

/**
 * Tries the file as an image, enlargeable in a dialog.
 * Anything the browser cannot show as an image, such as a PDF, gets an
 * "Open file" link to a new tab that has no access back to this one.
 */
function DriverDocumentFile({
	url,
	documentName,
}: {
	readonly url: string;
	readonly documentName: string;
}) {
	const { t } = useTranslation();
	const [isImage, setIsImage] = useState(true);
	if (!isImage) {
		return (
			<div className="flex flex-wrap items-center gap-2">
				<Button asChild variant="secondary">
					<a href={url} target="_blank" rel="noopener noreferrer">
						<ExternalLinkIcon aria-hidden="true" />
						{t("admin.drivers.detail.openFile")}
						<span className="sr-only">
							{t("admin.drivers.detail.opensInNewTab", { name: documentName })}
						</span>
					</a>
				</Button>
			</div>
		);
	}
	const alt = t("admin.drivers.detail.fileAlt", { name: documentName });
	return (
		<Dialog>
			<DialogTrigger asChild>
				<button
					type="button"
					aria-label={t("admin.drivers.detail.enlargeFile", {
						name: documentName,
					})}
					className="flex w-fit max-w-full cursor-zoom-in overflow-hidden rounded-md border border-border bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
				>
					<DocumentImage
						url={url}
						alt={alt}
						onError={() => setIsImage(false)}
						className="max-h-64"
					/>
				</button>
			</DialogTrigger>
			<DialogContent
				showCloseButton={false}
				className="w-[calc(100%-2rem)] gap-stack sm:max-w-4xl"
			>
				<DialogHeader>
					<DialogTitle>{documentName}</DialogTitle>
					<DialogDescription>
						{t("admin.drivers.detail.enlargedFileDescription")}
					</DialogDescription>
				</DialogHeader>
				<div className="flex justify-center overflow-auto">
					<DocumentImage url={url} alt={alt} className="max-h-160" />
				</div>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary">{t("common.close")}</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

/** A Driver's uploaded file as an image; the file host never learns this page's address. */
function DocumentImage({
	url,
	alt,
	className,
	onError,
}: {
	readonly url: string;
	readonly alt: string;
	readonly className: string;
	readonly onError?: () => void;
}) {
	return (
		<img
			src={url}
			alt={alt}
			referrerPolicy="no-referrer"
			onError={onError}
			className={cn("max-w-full object-contain", className)}
		/>
	);
}

/** Form or signature data as plain field names and values, whatever the keys. */
function DriverDocumentFields({
	fields,
}: {
	readonly fields: readonly DocumentField[];
}) {
	const { t } = useTranslation();
	if (fields.length === 0) {
		return (
			<p className="text-body-md text-muted-foreground">
				{t("admin.drivers.detail.noData")}
			</p>
		);
	}
	return (
		<dl className="grid grid-cols-1 gap-stack rounded-md bg-muted p-3 @md/pageLayout:grid-cols-2">
			{fields.map((field) => (
				<div key={field.name} className="flex min-w-0 flex-col gap-1">
					<dt className="wrap-break-word text-body-md text-muted-foreground">
						{field.name}
					</dt>
					<dd className="wrap-anywhere whitespace-pre-wrap text-body-md">
						{displayText(field.value)}
					</dd>
				</div>
			))}
		</dl>
	);
}
