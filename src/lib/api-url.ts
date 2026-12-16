/**
 * Absolute backend URL for one endpoint.
 * A missing base must not become the relative path `undefined/...`, which the
 * browser resolves against the page you are on (so admin sign-in from
 * `/auth/admin/login` was requested at `/auth/admin/undefined/auth/admin/login`).
 */
export function buildApiUrl(
	endpoint: string,
	base: string | undefined = import.meta.env.VITE_API_URL,
): string {
	const normalizedBase =
		typeof base === "string" ? base.replace(/\/$/, "") : "";
	if (
		!normalizedBase.startsWith("http://") &&
		!normalizedBase.startsWith("https://")
	) {
		throw new Error("VITE_API_URL must be an absolute http(s) URL");
	}
	const path = endpoint.replace(/^\//, "");
	return `${normalizedBase}/${path}`;
}
