import { FormikHelpers } from "formik";
import { describe, expect, it, vi } from "vitest";
import { resolveErrorMessage } from "./error-messages";
import { handleFormikError } from "./utils";

describe("resolveErrorMessage", () => {
	it("maps Flight, currency and editability codes to their messages", () => {
		expect(
			resolveErrorMessage(
				{ code: "FLIGHT_DATES_INVALID", message: "from the server" },
				"en",
			),
		).toBe("The Flight must end on or after it starts");
		expect(
			resolveErrorMessage(
				{ code: "CURRENCY_NOT_ACCEPTED", message: "from the server" },
				"en",
			),
		).toBe("That currency is not accepted");
		expect(
			resolveErrorMessage(
				{ code: "MONEY_PRECISION_EXCEEDED", message: "from the server" },
				"en",
			),
		).toBe("The amount has more decimal places than the currency allows");
		expect(
			resolveErrorMessage(
				{ code: "CAMPAIGN_NOT_EDITABLE", message: "from the server" },
				"en",
			),
		).toBe(
			"A Campaign can only be changed while it is a draft or has been returned for changes",
		);
	});

	it("maps Creative upload codes to their messages", () => {
		expect(
			resolveErrorMessage(
				{ code: "CREATIVE_TOO_LARGE", message: "from the server" },
				"en",
			),
		).toBe("That file is larger than the maximum for its type");
		expect(
			resolveErrorMessage(
				{ code: "CREATIVE_OBJECT_MISSING", message: "from the server" },
				"en",
			),
		).toBe("Upload the file before confirming it");
		expect(
			resolveErrorMessage(
				{ code: "CREATIVE_ALREADY_CONFIRMED", message: "from the server" },
				"en",
			),
		).toBe("This Creative has already been confirmed");
		expect(
			resolveErrorMessage(
				{ code: "CREATIVE_LIMIT_REACHED", message: "from the server" },
				"en",
			),
		).toBe("This Campaign already holds the maximum number of Creatives");
		expect(
			resolveErrorMessage(
				{ code: "CREATIVE_DURATION_NOT_ALLOWED", message: "from the server" },
				"en",
			),
		).toBe("A still image has no duration");
		expect(
			resolveErrorMessage(
				{ code: "CREATIVE_NOT_FOUND", message: "from the server" },
				"en",
			),
		).toBe("Creative not found");
	});

	it("maps admin sign-in and permission-denied codes to their messages", () => {
		expect(
			resolveErrorMessage(
				{ code: "ADMIN_INVALID_CREDENTIALS", message: "from the server" },
				"en",
			),
		).toBe("That email or password is wrong");
		expect(
			resolveErrorMessage(
				{ code: "USER_SUSPENDED", message: "from the server" },
				"en",
			),
		).toBe("This account is suspended. Contact another Admin");
		expect(
			resolveErrorMessage(
				{ code: "PERMISSION_DENIED", message: "from the server" },
				"en",
			),
		).toBe("You do not have access to this");
		expect(
			resolveErrorMessage(
				{ code: "LOOKUP_CODE_TAKEN", message: "from the server" },
				"en",
			),
		).toBe("That code is already used");
		expect(
			resolveErrorMessage(
				{ code: "LOOKUP_NOT_FOUND", message: "from the server" },
				"en",
			),
		).toBe("That entry no longer exists");
		expect(
			resolveErrorMessage(
				{ code: "LOOKUP_CODE_TAKEN", message: "from the server" },
				"ar",
			),
		).toBe("هذا الرمز مستخدم بالفعل");
		expect(
			resolveErrorMessage(
				{ code: "ADMIN_ALREADY_ACTIVE", message: "from the server" },
				"en",
			),
		).toBe("This person is already an active Admin");
	});

	it("maps an invalid Advertiser status transition to a clear message", () => {
		expect(
			resolveErrorMessage(
				{
					code: "ADVERTISER_INVALID_STATUS_TRANSITION",
					message: "from the server",
				},
				"en",
			),
		).toBe(
			"This Advertiser's status changed, so that action is no longer available",
		);
		expect(
			resolveErrorMessage(
				{
					code: "ADVERTISER_INVALID_STATUS_TRANSITION",
					message: "from the server",
				},
				"ar",
			),
		).toBe("تغيّرت حالة هذا المعلن، لذلك لم يعد هذا الإجراء متاحاً");
	});

	it.each([
		[
			"DRIVER_NOT_FOUND",
			"This Driver no longer exists",
			"لم يعد هذا السائق موجوداً",
		],
		[
			"DRIVER_DOCUMENT_NOT_FOUND",
			"This Document is no longer on the Driver's checklist",
			"لم يعد هذا المستند ضمن قائمة مستندات السائق",
		],
		[
			"DRIVER_NOT_IN_REVIEW",
			"This Driver is no longer waiting for Review, so their Documents cannot be reviewed",
			"لم يعد هذا السائق بانتظار المراجعة، لذلك لا يمكن مراجعة مستنداته",
		],
		[
			"DOCUMENT_NOT_REVIEWABLE",
			"This Document has already been decided or was not submitted, so it cannot be reviewed",
			"تم البت في هذا المستند أو لم يُرسَل بعد، لذلك لا يمكن مراجعته",
		],
		[
			"INVALID_STATUS_TRANSITION",
			"The status changed, so that action is no longer available",
			"تغيّرت الحالة، لذلك لم يعد هذا الإجراء متاحاً",
		],
		[
			"CHECKLIST_NOT_APPROVED",
			"This Driver cannot be approved until every required Document is approved and none is rejected",
			"لا يمكن قبول هذا السائق قبل قبول كل المستندات المطلوبة وعدم وجود أي مستند مرفوض",
		],
	])("maps the Driver review refusal %s in en and ar", (code, english, arabic) => {
		const error = { code, message: "from the server" };
		expect(resolveErrorMessage(error, "en")).toBe(english);
		expect(resolveErrorMessage(error, "ar")).toBe(arabic);
	});

	it.each([
		[
			"CAMPAIGN_NOT_DELETABLE",
			"This Campaign is no longer a draft, so it cannot be deleted",
			"لم تعد هذه الحملة مسودة، لذلك لا يمكن حذفها",
		],
		["CAMPAIGN_NOT_FOUND", "Campaign not found", "الحملة غير موجودة"],
		[
			"CAMPAIGN_NOT_SUBMITTABLE",
			"This Campaign can no longer be submitted because its status changed",
			"لم يعد من الممكن تقديم هذه الحملة للمراجعة لأن حالتها تغيّرت",
		],
		[
			"CAMPAIGN_INCOMPLETE",
			"This Campaign still has gaps to fill before it can be submitted",
			"لا تزال في هذه الحملة نواقص يجب إكمالها قبل تقديمها للمراجعة",
		],
		[
			"CAMPAIGN_NOT_ARCHIVABLE",
			"This Campaign cannot be archived: drafts are deleted instead, and archived Campaigns stay archived",
			"لا يمكن أرشفة هذه الحملة: المسودات تُحذف بدلًا من ذلك، والحملات المؤرشفة تبقى مؤرشفة",
		],
		[
			"CAMPAIGN_NOT_WITHDRAWABLE",
			"This Campaign is no longer pending review, so it cannot be withdrawn",
			"لم تعد هذه الحملة قيد المراجعة، لذلك لا يمكن سحبها",
		],
	])("maps the Campaign lifecycle refusal %s in en and ar", (code, english, arabic) => {
		const error = { code, message: "from the server" };
		expect(resolveErrorMessage(error, "en")).toBe(english);
		expect(resolveErrorMessage(error, "ar")).toBe(arabic);
	});

	it.each([
		[
			"ZONE_NOT_FOUND",
			"That Zone no longer exists",
			"هذه المنطقة لم تعد موجودة",
		],
		[
			"ZONE_UPDATE_EMPTY",
			"Change the Zone's name or shape before saving",
			"غيّر اسم المنطقة أو شكلها قبل الحفظ",
		],
		[
			"ZONE_IN_USE",
			"This Zone is still targeted by a Campaign, so it cannot be deleted",
			"لا تزال حملة تستهدف هذه المنطقة، لذلك لا يمكن حذفها",
		],
	])("maps the Zone refusal %s in en and ar", (code, english, arabic) => {
		const error = { code, message: "from the server" };
		expect(resolveErrorMessage(error, "en")).toBe(english);
		expect(resolveErrorMessage(error, "ar")).toBe(arabic);
	});

	it("maps a taken Role name and a missing Role to their messages", () => {
		expect(
			resolveErrorMessage(
				{ code: "ROLE_NAME_TAKEN", message: "from the server" },
				"en",
			),
		).toBe("A Role with this name already exists");
		expect(
			resolveErrorMessage(
				{ code: "ROLE_NOT_FOUND", message: "from the server" },
				"en",
			),
		).toBe("That Role no longer exists");
	});

	it("maps an expired or already-used Admin token to a clear message", () => {
		expect(
			resolveErrorMessage(
				{ code: "ADMIN_TOKEN_EXPIRED", message: "from the server" },
				"en",
			),
		).toBe("This link has expired");
		expect(
			resolveErrorMessage(
				{ code: "ADMIN_TOKEN_INVALID", message: "from the server" },
				"en",
			),
		).toBe("This link is invalid or has already been used");
	});

	it.each([
		[
			"REJECTION_REASON_KEY_TAKEN",
			"That key is already used",
			"هذا المفتاح مستخدم بالفعل",
		],
		[
			"REJECTION_REASON_NOT_FOUND",
			"That Rejection reason no longer exists",
			"لم يعد سبب الرفض هذا موجودًا",
		],
		[
			"DOCUMENT_TYPE_NOT_FOUND",
			"One or more of those document types is not on the Driver checklist",
			"أحد أنواع المستندات هذه ليس ضمن قائمة مستندات السائق",
		],
	])("maps the Rejection reason catalog refusal %s in en and ar", (code, english, arabic) => {
		const error = { code, message: "from the server" };
		expect(resolveErrorMessage(error, "en")).toBe(english);
		expect(resolveErrorMessage(error, "ar")).toBe(arabic);
	});

	it("keeps the server message when the code is unknown", () => {
		expect(
			resolveErrorMessage(
				{ code: "NOT_A_CAMPAIGN_CODE", message: "Something else failed" },
				"en",
			),
		).toBe("Something else failed");
	});
});

describe("handleFormikError", () => {
	function formikStub(): FormikHelpers<Record<string, string>> & {
		setFieldError: ReturnType<typeof vi.fn>;
	} {
		const setFieldError = vi.fn();
		return { setFieldError } as unknown as FormikHelpers<
			Record<string, string>
		> & {
			setFieldError: ReturnType<typeof vi.fn>;
		};
	}

	it("sets a field error from validation details", () => {
		const formik = formikStub();
		handleFormikError(
			{
				code: "VALIDATION_ERROR",
				message: "Request validation failed",
				details: [
					{
						field: "name",
						constraints: ["name must be longer than or equal to 3 characters"],
					},
				],
			},
			formik,
		);
		expect(formik.setFieldError).toHaveBeenCalledWith(
			"name",
			"name must be longer than or equal to 3 characters",
		);
	});

	it("accepts domain details that are an object", () => {
		const formik = formikStub();
		expect(() =>
			handleFormikError(
				{
					code: "CAMPAIGN_NOT_EDITABLE",
					message:
						"A Campaign can only be changed while it is a draft or has been returned for changes",
					details: { status: "LIVE" },
				},
				formik,
			),
		).not.toThrow();
		expect(formik.setFieldError).not.toHaveBeenCalled();
	});

	it("renames a detail field onto the form field that displays it", () => {
		const formik = formikStub();
		handleFormikError(
			{
				code: "VALIDATION_ERROR",
				message: "Request validation failed",
				details: [
					{
						field: "totalBudget.amount",
						constraints: [
							"amount must be a non-negative decimal string with at most 4 fractional digits",
						],
					},
				],
			},
			formik,
			{ "totalBudget.amount": "totalAmount" },
		);
		expect(formik.setFieldError).toHaveBeenCalledWith(
			"totalAmount",
			"amount must be a non-negative decimal string with at most 4 fractional digits",
		);
	});
});
