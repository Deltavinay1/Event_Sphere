import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { BrowserRouter, Routes, Route } from "react-router";
import { Base, UserBase, ClientBase } from "./components/index.ts";
import {
	Home,
	CreateEvent,
	ClientLandingPage,
	AdminLoginPage,
	EventManagementDashboard,
} from "./pages/index.ts";
import Test from "./pages/Test.tsx";
import conf from "./config/config.ts";

createRoot(document.getElementById("root")!).render(
	<GoogleOAuthProvider clientId={conf.oAuthClientID}>
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<App />}>
					{/* user routes */}

					<Route path="/" element={<UserBase />}>
						<Route path="" element={<Home />} />
					</Route>

					<Route path="test" element={<Test />} />

					{/* client routes */}

					<Route path="client/" element={<Base />}>
						<Route path="" element={<ClientLandingPage />} />

						<Route path="" element={<ClientBase />}>
							<Route path="create-event" element={<CreateEvent />} />
						</Route>
					</Route>

					{/* admin routes */}
					<Route path="admin/" element={<Base />}>
						<Route path="" element={<AdminLoginPage />} />
						<Route path="dashboard" element={<EventManagementDashboard />} />
					</Route>
				</Route>
			</Routes>
		</BrowserRouter>
	</GoogleOAuthProvider>
);
