import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import "./index.css";
import App from "./App";
import { AuthProvider } from "@/context/AuthContext";
import { useAuthBootstrap } from "@/hooks/useAuthBootstrap";

const queryClient = new QueryClient();

function AppWithProviders() {
	const { isLoading } = useAuthBootstrap();

	if (isLoading) {
		return (
			<div
				style={{
					minHeight: "100vh",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					fontFamily: "Inter, system-ui, sans-serif",
					color: "#1f2933",
				}}
			>
				Cargando tu sesión...
			</div>
		);
	}

	return <App />;
}

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<AuthProvider>
				<AppWithProviders />
			</AuthProvider>
		</QueryClientProvider>
	</StrictMode>,
);
