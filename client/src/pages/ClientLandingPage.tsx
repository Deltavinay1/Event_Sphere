import React, { useEffect } from "react";
import { Calendar, MapPin, Users, Share2, Star } from "lucide-react";
import { useAuth0 } from "@auth0/auth0-react";
// import { useGoogleLogin, TokenResponse } from "@react-oauth/google";
// import useClient from "../store/client.ts";
import apiClient, { LoginPayload } from "../api/index.ts";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useRole } from "../store/index.ts";
import { Role } from "../data/siteConfig.ts";
import { set } from "react-hook-form";

const LandingPage: React.FC = () => {
	// const { setIsAuthenticated } = useClient();
	const navigate = useNavigate();
	const { setRole } = useRole();

	const { loginWithPopup, isAuthenticated, user, logout } = useAuth0();

	// const googleLogin = useGoogleLogin({
	// 	onSuccess: async (tokenResponse: TokenResponse) => {
	// 		console.log(tokenResponse);
	// 		await apiClient.getTokenResponse(tokenResponse.access_token);
	// 	},
	// });

	const loginClient = () => {
		loginWithPopup();
		// loginWithRedirect();
		// googleLogin();
		// setIsAuthenticated(true);
		// navigate("/create-event");
	};

	const features = [
		{
			icon: <Calendar className="h-8 w-8 text-blue-600" />,
			title: "Seamless Event Creation",
			description:
				"Easily create and manage events with our intuitive interface. From music festivals to corporate conferences, bring your event to life in minutes.",
		},
		{
			icon: <MapPin className="h-8 w-8 text-blue-600" />,
			title: "Location Discovery",
			description:
				"Find the perfect venues and explore exciting events happening around you. Our smart location-based search makes event discovery effortless.",
		},
		{
			icon: <Users className="h-8 w-8 text-blue-600" />,
			title: "Community Connection",
			description:
				"Connect with like-minded individuals, join interest groups, and expand your social and professional networks through events.",
		},
		{
			icon: <Share2 className="h-8 w-8 text-blue-600" />,
			title: "Easy Sharing",
			description:
				"Spread the word about your events with one-click sharing across social media platforms and direct invitation tools.",
		},
	];

	const testimonials = [
		{
			name: "Sarah Johnson",
			role: "Marketing Manager",
			quote:
				"EventSphere has revolutionized how we organize corporate events. It's incredibly user-friendly!",
			rating: 5,
		},
		{
			name: "Mike Rodriguez",
			role: "Freelance Musician",
			quote:
				"I've discovered so many great gigs and networking opportunities through EventSphere.",
			rating: 5,
		},
	];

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
				setRole(Role.Client);
				navigate("/client/create-event");
			})
			.catch((error) => {
				toast.error("Login failed");
				console.error("Login failed:", error);
				logout({
					logoutParams: {
						returnTo: window.location.origin + "/client",
					},
				});
				setRole(null);
			});
	}, [isAuthenticated]);

	useEffect(() => {
		if (isAuthenticated) {
			navigate("/client/create-event");
		}
	}, []);

	return (
		<div className="bg-gray-50 min-h-screen">
			{/* Hero Section */}
			<header className="relative bg-white">
				<div className="container mx-auto px-4 py-24 text-center">
					<h1 className="text-5xl font-bold mb-6 text-gray-800">
						Discover, Create, <span className="text-blue-600">Connect</span>
					</h1>
					<p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
						EventSphere is your all-in-one platform for creating, finding, and
						managing events that matter to you.
					</p>
					<div className="flex justify-center space-x-4">
						<button
							onClick={loginClient}
							className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
						>
							Get Started
						</button>
						<button className="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50 transition">
							Learn More
						</button>
					</div>
				</div>
			</header>

			{/* Features Section */}
			<section className="container mx-auto px-4 py-16">
				<div className="text-center mb-12">
					<h2 className="text-4xl font-bold text-gray-800 mb-4">
						Why Choose EventSphere?
					</h2>
					<p className="text-gray-600 max-w-2xl mx-auto">
						We provide a comprehensive platform that simplifies event management
						and discovery.
					</p>
				</div>

				<div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
					{features.map((feature, index) => (
						<div
							key={index}
							className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition text-center"
						>
							<div className="flex justify-center mb-4">{feature.icon}</div>
							<h3 className="text-xl font-semibold mb-3 text-gray-800">
								{feature.title}
							</h3>
							<p className="text-gray-600">{feature.description}</p>
						</div>
					))}
				</div>
			</section>

			{/* Testimonials Section */}
			<section className="bg-white py-16">
				<div className="container mx-auto px-4">
					<div className="text-center mb-12">
						<h2 className="text-4xl font-bold text-gray-800 mb-4">
							What Our Users Say
						</h2>
						<p className="text-gray-600 max-w-2xl mx-auto">
							Hear from event organizers and attendees who have transformed
							their event experiences with EventSphere.
						</p>
					</div>

					<div className="grid md:grid-cols-2 gap-8">
						{testimonials.map((testimonial, index) => (
							<div key={index} className="bg-gray-50 p-6 rounded-xl shadow-sm">
								<div className="flex items-center mb-4">
									{[...Array(testimonial.rating)].map((_, i) => (
										<Star
											key={i}
											className="h-5 w-5 text-yellow-500 fill-current"
										/>
									))}
								</div>
								<p className="text-gray-700 italic mb-4">
									"{testimonial.quote}"
								</p>
								<div>
									<p className="font-semibold text-gray-800">
										{testimonial.name}
									</p>
									<p className="text-gray-600 text-sm">{testimonial.role}</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Call to Action */}
			<section className="bg-blue-600 text-white py-16">
				<div className="container mx-auto px-4 text-center">
					<h2 className="text-4xl font-bold mb-6">Ready to Get Started?</h2>
					<p className="text-xl mb-8 max-w-2xl mx-auto">
						Join thousands of event creators and attendees who are making
						memorable experiences with EventSphere.
					</p>
					<div className="flex justify-center space-x-4">
						<button className="bg-white text-blue-600 px-8 py-3 rounded-lg hover:bg-gray-100 transition">
							Create an Account
						</button>
						<button className="border border-white text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition">
							Explore Events
						</button>
					</div>
				</div>
			</section>
		</div>
	);
};

export default LandingPage;
