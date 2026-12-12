import { useFormik } from "formik";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type {
	CatalogRejectionReason,
	RejectionReasonFormValues,
} from "../types";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
		i18n: { language: "en", dir: () => "ltr" },
	}),
}));

const { RejectionReasonFormFields } = await import(
	"./RejectionReasonFormFields"
);

const blurry: CatalogRejectionReason = {
	key: "image-unreadable",
	labelAr: "الصورة غير واضحة",
	labelEn: "The image is blurry",
	documentTypeKeys: ["NATIONAL_ID_FRONT"],
	active: true,
};

describe("RejectionReasonFormFields", () => {
	it("lets the Admin type a key when creating a reason", () => {
		const html = renderFields({ mode: "create" });
		expect(keyInput(html)).not.toMatch(/\sdisabled(=|\s|>)/);
		expect(html).toContain("admin.rejectionReasons.key");
	});

	it("locks the key when editing a reason", () => {
		const html = renderFields({ mode: "edit", reason: blurry });
		expect(keyInput(html)).toMatch(/\sdisabled(=|\s|>)/);
		expect(html).toContain("image-unreadable");
	});

	it("asks for both labels", () => {
		const html = renderFields({ mode: "create" });
		expect(html).toContain("admin.rejectionReasons.labelAr");
		expect(html).toContain("admin.rejectionReasons.labelEn");
		expect(html).toContain('name="labelAr"');
		expect(html).toContain('name="labelEn"');
	});

	it("lets the Admin pick document types, and says none selected means all", () => {
		const html = renderFields({ mode: "edit", reason: blurry });
		expect(html).toContain("admin.rejectionReasons.documentTypesHint");
		expect(html).toContain("admin.drivers.documents.names.NATIONAL_ID_FRONT");
		expect(toggleContaining(html, "NATIONAL_ID_FRONT")).toContain(
			'aria-pressed="true"',
		);
		expect(toggleContaining(html, "VEHICLE_LICENSE")).toContain(
			'aria-pressed="false"',
		);
	});
});

function renderFields(
	editor: { mode: "create" } | { mode: "edit"; reason: CatalogRejectionReason },
): string {
	return renderToStaticMarkup(createElement(FieldsHost, { editor }));
}

function FieldsHost({
	editor,
}: {
	readonly editor:
		| { mode: "create" }
		| { mode: "edit"; reason: CatalogRejectionReason };
}) {
	const formik = useFormik<RejectionReasonFormValues>({
		initialValues:
			editor.mode === "edit"
				? {
						key: editor.reason.key,
						labelAr: editor.reason.labelAr,
						labelEn: editor.reason.labelEn,
						documentTypeKeys: [...editor.reason.documentTypeKeys],
					}
				: { key: "", labelAr: "", labelEn: "", documentTypeKeys: [] },
		onSubmit: () => undefined,
	});
	return createElement(RejectionReasonFormFields, {
		formik,
		isEditing: editor.mode === "edit",
		isSaving: false,
		formError: null,
		onClose: () => undefined,
	});
}

function keyInput(html: string): string {
	const input = html
		.match(/<input[\s\S]*?>/g)
		?.find((candidate) => candidate.includes('name="key"'));
	if (!input) {
		throw new Error("No key input");
	}
	return input;
}

function toggleContaining(html: string, text: string): string {
	const toggle = html
		.match(/<button[\s\S]*?<\/button>/g)
		?.find((candidate) => candidate.includes(text));
	if (!toggle) {
		throw new Error(`No toggle contains ${text}`);
	}
	return toggle;
}
