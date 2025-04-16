import { Calendar } from "lucide-react";
import Button from "./Button.tsx";
import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
// import { googleLogout, useGoogleLogin } from "@react-oauth/google";
// import useClient from "../store/client.ts";
import apiClient, { LoginPayload } from "../api/index.ts";
import { toast } from "sonner";
import { useRole } from "../store/index.ts";
import { Role } from "../data/siteConfig.ts";

function Navbar() {
	const { loginWithPopup, logout, isAuthenticated, user } = useAuth0();
	const { setRole } = useRole();

	// const { isAuthenticated, setIsAuthenticated } = useClient();

	// const googleLogin = useGoogleLogin({
	// 	onSuccess: (tokenResponse) => {
	// 		console.log(tokenResponse);
	// 	},
	// });

	const loginClient = () => {
		loginWithPopup();
		// googleLogin();
		// setIsAuthenticated(true);
	};

	const logoutClient = async () => {
		console.log(`Logging out client: ${user}`);
		apiClient.Client.logout()
			.then(() => {
				logout({
					logoutParams: {
						returnTo: window.location.origin + "/client",
					},
				});

				setRole(null);
			})
			.catch((error) => {
				toast.error("Logout failed");
				console.error("Error logging out:", error);
			});

		// googleLogout();
		// setIsAuthenticated(false);
		// console.log("Client logged out");
	};

	useEffect(() => {
		if (!isAuthenticated) {
			return;
		}

		const loginClient = async () => {
			if (!user || !user.email || !user.name) {
				return;
			}

			const payload: LoginPayload = {
				email: user.email,
				full_name: user.name,
				profile_pic: user.picture || "",
			};

			await apiClient.Client.login(payload);
		};

		loginClient()
			.then(() => {
				toast.success("Login successful");
				setRole(Role.Client);
			})
			.catch((error) => {
				console.error("Login failed:", error);
				logout({
					logoutParams: {
						returnTo: window.location.origin + "/client",
					},
				});
			});
	}, [isAuthenticated]);

	return (
		<header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
			<div className="container mx-auto px-4 flex h-16 items-center justify-between">
				<a href="/" className="flex items-center gap-2 font-bold text-xl">
					<Calendar className="h-6 w-6" />
					<span>EventSphere</span>
				</a>
				<nav className="hidden md:flex gap-6">
					<a href="#" className="text-sm font-medium hover:text-blue-600">
						Browse Events
					</a>
					<a href="#" className="text-sm font-medium hover:text-blue-600">
						Create Event
					</a>
					<a href="#" className="text-sm font-medium hover:text-blue-600">
						Pricing
					</a>
					<a href="#" className="text-sm font-medium hover:text-blue-600">
						About
					</a>
				</nav>
				<div className="flex items-center gap-4">
					{!isAuthenticated ? (
						<button
							onClick={loginClient}
							className="font-medium hover:text-blue-600 hidden sm:inline-block"
						>
							Sign In
						</button>
					) : (
						<button
							onClick={logoutClient}
							className="font-medium hover:text-blue-600 hidden sm:inline-block"
						>
							Log Out
						</button>
					)}
					<Button>Get Started</Button>
				</div>
			</div>
		</header>
	);
}

export default Navbar;
