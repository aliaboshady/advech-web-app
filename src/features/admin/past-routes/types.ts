export type RoutePoint = {
	readonly lat: number;
	readonly lng: number;
	readonly accuracyM: number | null;
	readonly speedMps: number | null;
	readonly headingDeg: number | null;
	readonly observedAt: string;
};

export type RouteSegment = {
	readonly points: readonly RoutePoint[];
};

export type SessionRoute = {
	readonly segments: readonly RouteSegment[];
};

export type SessionEndReason =
	| "DRIVER"
	| "NO_MOVEMENT"
	| "ABANDONED"
	| "SUSPENDED"
	| null;

export type DriverScanSession = {
	readonly id: string;
	readonly startedAt: string;
	readonly endedAt: string | null;
	readonly status: string;
	readonly endReason: SessionEndReason;
	readonly route: SessionRoute;
};

export type DriverDaySessions = {
	readonly driverProfileId: string;
	readonly firstName: string | null;
	readonly lastName: string | null;
	readonly date: string;
	readonly timeZone: string;
	readonly sessions: readonly DriverScanSession[];
};
