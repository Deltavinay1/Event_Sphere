import React, { useState } from "react";
import { Lock, User, LogIn, Calendar } from "lucide-react";
import apiClient, { AdminLoginPayload } from "../api/index.ts";
import { toast } from "sonner";
import { useNavigate } from "react-router";
import { useAdmin } from "../store/index.ts";

const AdminLoginPage: React.FC = () => {
	const navigate = useNavigate();
	const { setAdmin } = useAdmin();

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		// Implement login logic here
		console.log("Login attempt", { email, password });

		const payload: AdminLoginPayload = {
			email,
			password,
		};

		try {
			const response = await apiClient.Admin.login(payload);
			setAdmin(response ? response.email : null);
			toast.success("Login successful");
			navigate("/admin/dashboard");
		} catch (error) {
			toast.error("Login failed. Please check your credentials. Error: ");
			console.log(`Login error: `, error);
		}
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center px-4 py-12">
			<div className="w-full max-w-md">
				<div className="bg-white shadow-2xl rounded-xl overflow-hidden">
					<div className="bg-blue-600 text-white text-center py-6 flex items-center justify-center">
						<Calendar className="h-8 w-8 mr-3 text-white" />
						<h1 className="text-3xl font-bold">EventSphere</h1>
					</div>

					<form onSubmit={handleSubmit} className="p-8 space-y-6">
						<div className="space-y-2">
							<label
								htmlFor="email"
								className="block text-gray-700 flex items-center"
							>
								<User className="mr-2 h-5 w-5 text-gray-500" /> Email
							</label>
							<div className="relative">
								<input
									type="email"
									id="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									placeholder="Enter your email"
									className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
									required
								/>
							</div>
						</div>

						<div className="space-y-2">
							<label
								htmlFor="password"
								className="block text-gray-700 flex items-center"
							>
								<Lock className="mr-2 h-5 w-5 text-gray-500" /> Password
							</label>
							<div className="relative">
								<input
									type="password"
									id="password"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									placeholder="Enter your password"
									className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
									required
								/>
							</div>
						</div>

						<div className="pt-2">
							<button
								type="submit"
								className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center"
							>
								<LogIn className="mr-2 h-5 w-5" /> Login
							</button>
						</div>

						<div className="text-center">
							<a href="#" className="text-blue-600 hover:underline text-sm">
								Forgot Password?
							</a>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
};

export default AdminLoginPage;
