import { RouterProvider } from "@tanstack/react-router";
import ReactDOM from "react-dom/client";
import { TopLoaderProvider } from "./components/TopLoader";
import "./i18n";
import { router } from "./router";

const rootElement = document.getElementById("app")!;

if (!rootElement.innerHTML) {
	const root = ReactDOM.createRoot(rootElement);
	root.render(
		<TopLoaderProvider>
			<RouterProvider router={router} />
		</TopLoaderProvider>,
	);
}
