import { Calendar } from "lucide-react";
import Button from "./Button.tsx";
import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
// import { googleLogout, useGoogleLogin } from "@react-oauth/google";
// import useClient from "../store/client.ts";

function Navbar() {
	const { loginWithRedirect, logout, isAuthenticated, user } = useAuth0();

	// const { isAuthenticated, setIsAuthenticated } = useClient();

	// const googleLogin = useGoogleLogin({
	// 	onSuccess: (tokenResponse) => {
	// 		console.log(tokenResponse);
	// 	},
	// });

	const loginClient = () => {
		loginWithRedirect();
		// googleLogin();
		// setIsAuthenticated(true);
	};

	const logoutClient = () => {
		console.log(`Logging out client: ${user}`);
		logout({
			logoutParams: {
				returnTo: window.location.origin + "/client",
			},
		});

		// googleLogout();
		// setIsAuthenticated(false);
		// console.log("Client logged out");
	};

	useEffect(() => {
		isAuthenticated ? console.log(user) : null;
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
