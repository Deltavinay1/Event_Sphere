import { useEffect } from "react";
import { Calendar } from "lucide-react";
import Button from "./Button.tsx";
import { useAuth0 } from "@auth0/auth0-react";
import { toast } from "sonner";
import apiClient, { UserLoginPayload } from "../api/index.ts";

function Navbar() {
	const { loginWithPopup, logout, isAuthenticated, user } = useAuth0();

	const loginUser = () => {
		loginWithPopup();
	};

	const logoutUser = async () => {
		console.log(`Logging out user: ${user}`);

		apiClient.User.logout()
			.then(() => {
				logout({
					logoutParams: {
						returnTo: window.location.origin,
					},
				});
			})
			.catch((error) => {
				toast.error("Logout failed");
				console.error("Error logging out:", error);
			});
	};

	useEffect(() => {
		if (!isAuthenticated) {
			return;
		}

		const loginUser = async () => {
			if (!user || !user.email || !user.name) {
				return;
			}

			const payload: UserLoginPayload = {
				email: user.email,
				full_name: user.name,
				profile_pic: user.picture || "",
			};

			apiClient.User.login(payload)
				.then(() => {
					toast.success("Login successful");
					console.log("User logged in successfully");
				})
				.catch((error) => {
					console.error("Error logging in:", error);
					toast.error("Login failed");

					logout({
						logoutParams: {
							returnTo: window.location.origin,
						},
					});
				});
		};

		loginUser();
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
							onClick={loginUser}
							className="font-medium hover:text-blue-600 hidden sm:inline-block"
						>
							Sign In
						</button>
					) : (
						<button
							onClick={logoutUser}
							className="font-medium hover:text-blue-600 hidden sm:inline-block"
						>
							Log Out
						</button>
					)}
					<Button onClick={loginUser}>Get Started</Button>
				</div>
			</div>
		</header>
	);
}

export default Navbar;
