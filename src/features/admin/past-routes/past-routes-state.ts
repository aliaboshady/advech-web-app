import type { ErrorResponse } from "@/types";
import type { DriverDaySessions } from "./types";

export type PastRoutesError = ErrorResponse | "network";

export type PastRoutesState =
	| { readonly status: "idle" }
	| { readonly status: "loading" }
	| { readonly status: "error"; readonly error: PastRoutesError }
	| { readonly status: "ready"; readonly data: DriverDaySessions };
