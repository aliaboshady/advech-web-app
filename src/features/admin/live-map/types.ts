export type LiveDriverPosition = {
	readonly lat: number;
	readonly lng: number;
	readonly accuracyM: number | null;
	readonly observedAt: string;
	readonly receivedAt: string;
};

export type LiveDriver = {
	readonly driverProfileId: string;
	readonly firstName: string;
	readonly lastName: string;
	readonly sessionId: string;
	readonly sessionStartedAt: string;
	readonly position: LiveDriverPosition | null;
};
