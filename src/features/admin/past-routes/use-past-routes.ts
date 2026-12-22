import { useCallback, useEffect, useRef, useState } from "react";
import { listDrivers } from "@/features/admin/drivers/api/list-drivers";
import {
	DRIVER_QUEUE_ALL,
	type DriverSummary,
} from "@/features/admin/drivers/driver-summary";
import { isErrorResponse } from "@/lib/utils";
import { getDriverSessions } from "./api/get-driver-sessions";
import { todayInCairo } from "./past-routes-logic";
import type { PastRoutesState } from "./past-routes-state";

export type PastRoutesController = {
	readonly drivers: readonly DriverSummary[];
	readonly driversLoading: boolean;
	readonly driversUnavailable: boolean;
	readonly driverProfileId: string;
	readonly date: string;
	readonly selectedSessionId: string | null;
	readonly state: PastRoutesState;
	readonly setDriverProfileId: (id: string) => void;
	readonly setDate: (date: string) => void;
	readonly setSelectedSessionId: (id: string | null) => void;
	readonly reload: () => void;
};

/** Manage Driver/day selection and fetch that day's Scan Sessions and routes. */
export function usePastRoutes(): PastRoutesController {
	const [drivers, setDrivers] = useState<readonly DriverSummary[]>([]);
	const [driversLoading, setDriversLoading] = useState(true);
	const [driversUnavailable, setDriversUnavailable] = useState(false);

	const [driverProfileId, setDriverProfileIdState] = useState("");
	const [date, setDateState] = useState(() => todayInCairo());
	const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
		null,
	);
	const [state, setState] = useState<PastRoutesState>({ status: "idle" });
	const [reloadToken, setReloadToken] = useState(0);
	const requestIdRef = useRef(0);

	useEffect(() => {
		let cancelled = false;
		setDriversLoading(true);
		listDrivers({
			page: 1,
			limit: 100,
			status: DRIVER_QUEUE_ALL,
			orderBy: "updatedAt",
			orderType: "desc",
		})
			.then((res) => {
				if (cancelled) return;
				if (isErrorResponse(res.error) || !res.data) {
					setDriversUnavailable(true);
					return;
				}
				setDrivers(res.data);
				setDriversUnavailable(false);
			})
			.catch(() => {
				if (!cancelled) {
					setDriversUnavailable(true);
				}
			})
			.finally(() => {
				if (!cancelled) {
					setDriversLoading(false);
				}
			});

		return () => {
			cancelled = true;
		};
	}, []);

	const setDriverProfileId = useCallback((id: string) => {
		setDriverProfileIdState(id);
		setSelectedSessionId(null);
	}, []);

	const setDate = useCallback((nextDate: string) => {
		setDateState(nextDate);
		setSelectedSessionId(null);
	}, []);

	const reload = useCallback(() => {
		setReloadToken((n) => n + 1);
	}, []);

	useEffect(() => {
		const trimmedId = driverProfileId.trim();
		if (!trimmedId || !date) {
			setState({ status: "idle" });
			return;
		}

		const currentRequestId = requestIdRef.current + 1;
		requestIdRef.current = currentRequestId;
		setState({ status: "loading" });

		getDriverSessions(trimmedId, date)
			.then((res) => {
				if (requestIdRef.current !== currentRequestId) return;
				if (isErrorResponse(res.error)) {
					setState({ status: "error", error: res.error });
					return;
				}
				if (!res.data) {
					setState({ status: "error", error: "network" });
					return;
				}
				setState({ status: "ready", data: res.data });
			})
			.catch(() => {
				if (requestIdRef.current !== currentRequestId) return;
				setState({ status: "error", error: "network" });
			});
	}, [driverProfileId, date, reloadToken]);

	return {
		drivers,
		driversLoading,
		driversUnavailable,
		driverProfileId,
		date,
		selectedSessionId,
		state,
		setDriverProfileId,
		setDate,
		setSelectedSessionId,
		reload,
	};
}
