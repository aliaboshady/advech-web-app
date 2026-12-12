/** One Rejection reason as the catalog list returns it. */
export type CatalogRejectionReason = {
	readonly key: string;
	readonly labelAr: string;
	readonly labelEn: string;
	/** Empty means the reason applies to every document type. */
	readonly documentTypeKeys: readonly string[];
	readonly active: boolean;
};

export type RejectionReasonFormMode = "create" | "edit";

export type RejectionReasonFormValues = {
	readonly key: string;
	readonly labelAr: string;
	readonly labelEn: string;
	readonly documentTypeKeys: readonly string[];
};

export type CreateRejectionReasonBody = {
	readonly key: string;
	readonly labelAr: string;
	readonly labelEn: string;
	readonly documentTypeKeys: readonly string[];
};

export type UpdateRejectionReasonBody = {
	readonly labelAr: string;
	readonly labelEn: string;
	readonly documentTypeKeys: readonly string[];
};

export type RetireRejectionReasonBody = {
	readonly active: boolean;
};
