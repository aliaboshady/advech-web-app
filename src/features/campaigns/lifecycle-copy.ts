import { TFunction } from "i18next";
import { Campaign } from "./types";

export type MoveConfirmation = {
	title: string;
	description: string;
	confirm: string;
};

export type ConfirmedMoveCopy = {
	menuLabel: (t: TFunction) => string;
	confirmation: (t: TFunction, campaign: Campaign) => MoveConfirmation;
	success: (t: TFunction) => string;
};

/** The words for each move the Advertiser confirms, wherever it is offered. */
export const CONFIRMED_MOVE_COPY = {
	withdraw: {
		menuLabel: (t) => t("campaigns.lifecycle.withdraw.menuLabel"),
		confirmation: (t, campaign) => ({
			title: t("campaigns.lifecycle.withdraw.title"),
			description: t("campaigns.lifecycle.withdraw.description", {
				name: campaign.name,
			}),
			confirm: t("campaigns.lifecycle.withdraw.confirm"),
		}),
		success: (t) => t("campaigns.lifecycle.withdraw.success"),
	},
	archive: {
		menuLabel: (t) => t("campaigns.lifecycle.archive.menuLabel"),
		confirmation: (t, campaign) => ({
			title: t("campaigns.lifecycle.archive.title"),
			description: t("campaigns.lifecycle.archive.description", {
				name: campaign.name,
			}),
			confirm: t("campaigns.lifecycle.archive.confirm"),
		}),
		success: (t) => t("campaigns.lifecycle.archive.success"),
	},
	delete: {
		menuLabel: (t) => t("campaigns.lifecycle.delete.menuLabel"),
		confirmation: (t, campaign) => ({
			title: t("campaigns.lifecycle.delete.title"),
			description: t("campaigns.lifecycle.delete.description", {
				name: campaign.name,
			}),
			confirm: t("campaigns.lifecycle.delete.confirm"),
		}),
		success: (t) => t("campaigns.lifecycle.delete.success"),
	},
} as const satisfies Record<
	"withdraw" | "archive" | "delete",
	ConfirmedMoveCopy
>;
