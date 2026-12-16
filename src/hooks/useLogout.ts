import {
	useNavigate,
	useRouteContext,
	useRouter,
} from "@tanstack/react-router";
import { useState } from "react";
import { decideRoute, sessionNavigation } from "@/features/access/decide-route";
import { clearPermissionDenied } from "@/features/access/permission-denied-state";
import { logoutSession } from "@/features/auth/api/logout-session";
import { clearCachedOnboarding } from "@/features/onboarding/load-cached-onboarding";
import { clearDraft } from "@/features/onboarding/onboarding-draft";
import { clearCachedMe } from "@/features/users/load-cached-me";
import { forgetListSearches } from "@/lib/last-list-search";
import { clearTokens } from "@/lib/tokenUtils";

export function useLogout() {
	const navigate = useNavigate();
	const router = useRouter();
	const { me } = useRouteContext({ from: "__root__" });
	const [isLoggingOut, setIsLoggingOut] = useState(false);
	const handleLogout = async () => {
		setIsLoggingOut(true);
		try {
			await logOut();
		} finally {
			setIsLoggingOut(false);
		}
	};
	const logOut = async () => {
		const navigation = sessionNavigation(
			decideRoute({
				actor: null,
				area: me?.actorType === "ADMIN" ? "admin" : "advertiser",
				redirectTarget: undefined,
			}),
		);
		try {
			await logoutSession();
		} catch {
			// The local session still ends if the logout request fails.
		}
		clearTokens();
		if (me) {
			clearDraft(window.localStorage, me.id);
		}
		clearCachedMe();
		clearCachedOnboarding();
		clearPermissionDenied();
		forgetListSearches();
		await router.invalidate();
		if (navigation.kind === "href") {
			await navigate({ href: navigation.href });
			return;
		}
		if (navigation.kind === "to" && navigation.to === "/auth/login") {
			await navigate({ to: "/auth/login", search: navigation.search });
		}
	};
	return { handleLogout, isLoggingOut };
}
