import { InboxIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { twMerge } from "tailwind-merge";

type Props = {
	className?: string;
	/** Defaults to "Nothing here yet". */
	title?: string;
	/** Defaults to "There is no data to show." Say what to do next when you can. */
	description?: string;
	/** Optional call to action, usually a primary Button. */
	action?: React.ReactNode;
};

/** The one empty state: icon tile, title, description and an optional action. */
const NoDataFound = ({ className, title, description, action }: Props) => {
	const { t } = useTranslation();
	return (
		<div
			className={twMerge(
				"flex w-full flex-col items-center justify-center gap-2 px-4 py-12 text-center",
				className,
			)}
		>
			<span
				aria-hidden="true"
				className="mb-2 flex size-12 items-center justify-center rounded-lg border border-border bg-secondary/50 text-muted-foreground"
			>
				<InboxIcon className="size-5" />
			</span>
			<p className="text-headline-md">{title ?? t("common.noDataTitle")}</p>
			<p className="max-w-sm text-body-md text-muted-foreground">
				{description ?? t("common.noDataDescription")}
			</p>
			{action ? <div className="mt-3">{action}</div> : null}
		</div>
	);
};

export default NoDataFound;
