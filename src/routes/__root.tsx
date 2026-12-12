import { TanStackDevtools } from "@tanstack/react-devtools";
import {
	createRootRoute,
	HeadContent,
	Outlet,
	useRouter,
	useRouterState,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { useEffect } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "../styles.css";
import { NotFoundPage } from "@/components/NotFoundPage";
import { useTopLoader } from "@/components/TopLoader";
import {
	primeOnboarding,
	rememberAdvertiser,
} from "@/features/onboarding/prime-onboarding";
import { me } from "@/features/users/api/me";
import { loadCachedMe } from "@/features/users/load-cached-me";
import { registerSessionRefresh } from "@/features/users/refresh-session";
import { User } from "@/features/users/types";
import { resolveBypassMe } from "@/lib/resolve-bypass-me";
import { isDarkTheme, THEME_STORAGE_KEY } from "@/lib/theme";
import { getAccessToken } from "@/lib/tokenUtils";

async function fetchSessionUser(): Promise<User | null> {
	const response = await me();
	return response?.data ?? null;
}

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{
				title: "Advech",
			},
		],
	}),

	beforeLoad: async () => {
		const bypassAuth =
			import.meta.env.MODE === "development" &&
			import.meta.env.VITE_BYPASS_AUTH === "true";

		if (bypassAuth) {
			return {
				me: resolveBypassMe(import.meta.env.VITE_BYPASS_ACTOR),
				bypassAuth: true,
			};
		}

		const accessToken = getAccessToken();
		primeOnboarding(accessToken);
		const user = await loadCachedMe(accessToken, fetchSessionUser);
		if (user?.actorType === "ADVERTISER") {
			rememberAdvertiser(accessToken);
		}
		return {
			me: user,
			bypassAuth: false,
		};
	},

	notFoundComponent: NotFoundPage,
	component: RootComponent,
});

function RootComponent() {
	const router = useRouter();
	const routerStatus = useRouterState({ select: (state) => state.status });
	const { start: startTopLoader, done: doneTopLoader } = useTopLoader();
	useEffect(() => {
		registerSessionRefresh(() => {
			void router.invalidate();
		});
	}, [router]);

	useEffect(() => {
		const isDark = isDarkTheme(localStorage.getItem(THEME_STORAGE_KEY));

		document.documentElement.classList.toggle("dark", isDark);
		document.getElementById("app-splash")?.remove();
	}, []);

	useEffect(() => {
		if (routerStatus === "pending") {
			startTopLoader();
		} else {
			doneTopLoader();
		}
	}, [routerStatus, startTopLoader, doneTopLoader]);

	return (
		<>
			<HeadContent />
			<ToastContainer
				position="bottom-center"
				className="app-toast-container"
				toastClassName="app-toast"
			/>
			<Outlet />

			<TanStackDevtools
				config={{
					position: "bottom-right",
				}}
				plugins={[
					{
						name: "TanStack Router",
						render: <TanStackRouterDevtoolsPanel />,
					},
				]}
			/>
		</>
	);
}
