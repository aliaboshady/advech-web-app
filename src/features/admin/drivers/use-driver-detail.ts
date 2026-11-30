import { useEffect, useState } from "react";
import useRequest from "@/hooks/useRequest";
import { isErrorResponse } from "@/lib/utils";
import { BackendResponse, ErrorResponse } from "@/types";
import { getDriver } from "./api/get-driver";
import { DriverDetail } from "./driver-detail";

/**
 * The Driver open for Review.
 * A later action replaces this with the detail the backend returned.
 */
export function useDriverDetail(driverId: string) {
	const [driver, setDriver] = useState<DriverDetail | null>(null);
	const { request, isLoading, error } = useRequest<
		string,
		BackendResponse<DriverDetail>
	>(getDriver, { showErrorToast: false });
	/** Fetches the Driver again. If they are gone, the page shows not found. */
	const reload = async (): Promise<void> => {
		try {
			const result = await request(driverId);
			setDriver(result.data ?? null);
		} catch (error) {
			if (isErrorResponse(error) && error.code === "DRIVER_NOT_FOUND") {
				setDriver(null);
			}
			throw error;
		}
	};
	useEffect(() => {
		let isCurrent = true;
		setDriver(null);
		request(driverId)
			.then((result) => {
				if (isCurrent) {
					setDriver(result.data ?? null);
				}
			})
			.catch(() => {
				if (isCurrent) {
					setDriver(null);
				}
			});
		return () => {
			isCurrent = false;
		};
	}, [driverId]);
	return { driver, setDriver, reload, isLoading, error };
}

export type DriverDetailError = Error | ErrorResponse | undefined;
