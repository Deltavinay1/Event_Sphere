import React, { useEffect, useState } from "react";
import {
	Calendar,
	Clock,
	MapPin,
	Users,
	Tag,
	Building,
	User,
	Phone,
	ChevronLeft,
	IndianRupeeIcon,
} from "lucide-react";
import { useParams } from "react-router";
import apiClient from "../api";
import { useRole } from "../store/index.ts";
import { Role, Category } from "../data/siteConfig.ts";
import { Event as EventType } from "../data/siteConfig.ts";

interface EventDetails {
	id: string;
	title: string;
	description: string;
	location: string;
	event_time: Date;
	duration_in_minutes: number;
	capacity?: number;
	category: Category;
	booking_price: number;
	organisation?: string;
	contact_person_name?: string;
	contact_person_phone_number?: string;
	banner_pic: string;
	created_by?: {
		id: string;
		name: string;
		email: string;
		phone?: string;
	};
}

const EventDetails: React.FC = () => {
	const { eventId } = useParams<{ eventId: string }>();
	const { role } = useRole();

	const [event, setEvent] = useState<EventDetails | EventType | null>(null);
	const [endTime, setEndTime] = useState<Date | null>(null);
	const [userRole, setUserRole] = useState<string | null>(null);

	const onBookEvent = () => {
		console.log("Booking event with ID:", eventId);
	};

	const onEditEvent = () => {
		console.log("Editing event with ID:", eventId);
	};

	const onDeleteEvent = () => {
		console.log("Deleting event with ID:", eventId);
	};

	// Format date and time
	const formatDate = (dateString: string | Date): string => {
		if (!dateString) return "";

		try {
			const date = new Date(dateString);

			// Check if the date is valid
			if (isNaN(date.getTime())) {
				return "Invalid date";
			}

			// Fallback implementation if toLocaleDateString fails
			try {
				return date.toLocaleDateString("en-IN", {
					weekday: "long",
					year: "numeric",
					month: "long",
					day: "numeric",
				});
			} catch (e) {
				// Manual formatting as fallback
				const months = [
					"January",
					"February",
					"March",
					"April",
					"May",
					"June",
					"July",
					"August",
					"September",
					"October",
					"November",
					"December",
				];
				const days = [
					"Sunday",
					"Monday",
					"Tuesday",
					"Wednesday",
					"Thursday",
					"Friday",
					"Saturday",
				];

				const day = days[date.getDay()];
				const month = months[date.getMonth()];
				return `${day}, ${date.getDate()} ${month} ${date.getFullYear()}`;
			}
		} catch (error) {
			console.error("Error formatting date:", error);
			return "Date error";
		}
	};

	const formatTime = (dateString: string | Date): string => {
		if (!dateString) return "";

		try {
			const date = new Date(dateString);

			// Check if the date is valid
			if (isNaN(date.getTime())) {
				return "Invalid time";
			}

			// Fallback implementation if toLocaleTimeString fails
			try {
				return date.toLocaleTimeString("en-IN", {
					hour: "2-digit",
					minute: "2-digit",
					hour12: true,
				});
			} catch (e) {
				// Manual formatting as fallback
				let hours = date.getHours();
				const minutes = date.getMinutes().toString().padStart(2, "0");
				const ampm = hours >= 12 ? "PM" : "AM";

				// Convert to 12-hour format
				hours = hours % 12;
				hours = hours ? hours : 12; // 0 should be displayed as 12

				return `${hours}:${minutes} ${ampm}`;
			}
		} catch (error) {
			console.error("Error formatting time:", error);
			return "Time error";
		}
	};

	// Calculate end time
	const calculateEndTime = (
		startTimeStrting: string | Date,
		durationInMinutes: number
	): Date => {
		if (!startTimeStrting) return new Date();

		const startTime = new Date(startTimeStrting);

		const endTime = new Date(startTime);

		endTime.setMinutes(endTime.getMinutes() + durationInMinutes);
		return endTime;
	};

	// const endTime = calculateEndTime(
	// 	event?.event_time,
	// 	event?.duration_in_minutes
	// );

	useEffect(() => {
		setUserRole(role);
	}, [role]);

	useEffect(() => {
		const fetchEventDetails = async () => {
			try {
				const data = await apiClient.Event.getByID(Number(eventId));

				console.log("Event details:", data);

				const endingTime = calculateEndTime(
					new Date(data?.event_time),
					Number(data?.duration_in_minutes)
				);

				setEndTime(endingTime);

				setEvent(data);
			} catch (error) {
				console.error("Error fetching event details:", error);
			}
		};

		if (eventId) fetchEventDetails();
	}, []);

	return (
		<div className="bg-gray-50 min-h-screen pb-12">
			{/* Hero Image */}
			<div className="w-full h-[60vh] max-h-96">
				<img
					src={
						typeof event?.banner_pic === "string" ? event.banner_pic : undefined
					}
					alt={event?.title}
					className="w-full h-full object-cover"
				/>
			</div>

			<div className="container mx-auto px-4 mt-10">
				<div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
					<div className="grid md:grid-cols-3 gap-8">
						{/* Left Column: Event Details */}
						<div className="md:col-span-2">
							<div className="flex items-center">
								<ChevronLeft className="h-6 w-6 text-gray-800 -mt-6" />
								<h2 className="text-2xl font-bold mb-6 text-gray-800">
									{event?.title}
								</h2>
							</div>

							{/* event category */}

							<div className="flex items-center mb-4">
								<Tag className="h-5 w-5 mr-2" />
								<span className="text-gray-600">{event?.category}</span>
							</div>

							<div className="prose max-w-none mb-8 text-gray-700">
								<p>{event?.description}</p>
							</div>

							<div className="space-y-6">
								<div className="flex items-start">
									<Calendar className="h-6 w-6 text-blue-600 mt-1 mr-3 flex-shrink-0" />
									<div>
										<h3 className="font-medium text-gray-800">Date</h3>
										<p>{event?.event_time && formatDate(event?.event_time)}</p>
									</div>
								</div>

								<div className="flex items-start">
									<Clock className="h-6 w-6 text-blue-600 mt-1 mr-3 flex-shrink-0" />
									<div>
										<h3 className="font-medium text-gray-800">Time</h3>
										<p>
											{event?.event_time ? formatTime(event?.event_time) : null}{" "}
											- {endTime ? formatTime(endTime) : null} (
											{event?.duration_in_minutes} minutes)
										</p>
									</div>
								</div>

								<div className="flex items-start">
									<MapPin className="h-6 w-6 text-blue-600 mt-1 mr-3 flex-shrink-0" />
									<div>
										<h3 className="font-medium text-gray-800">Location</h3>
										<p>{event?.location}</p>
									</div>
								</div>

								{event?.capacity && (
									<div className="flex items-start">
										<Users className="h-6 w-6 text-blue-600 mt-1 mr-3 flex-shrink-0" />
										<div>
											<h3 className="font-medium text-gray-800">Capacity</h3>
											<p>{event.capacity} attendees</p>
										</div>
									</div>
								)}

								{event?.organisation && (
									<div className="flex items-start">
										<Building className="h-6 w-6 text-blue-600 mt-1 mr-3 flex-shrink-0" />
										<div>
											<h3 className="font-medium text-gray-800">
												Organization
											</h3>
											<p>{event?.organisation}</p>
										</div>
									</div>
								)}

								{/* Only show contact information to users who are not the creator */}
								{/* {userRole === Role.User && ( */}
								<>
									{event?.contact_person_name && (
										<div className="flex items-start">
											<User className="h-6 w-6 text-blue-600 mt-1 mr-3 flex-shrink-0" />
											<div>
												<h3 className="font-medium text-gray-800">
													Contact Person
												</h3>
												<p>{event.contact_person_name}</p>
											</div>
										</div>
									)}

									{event?.contact_person_phone_number && (
										<div className="flex items-start">
											<Phone className="h-6 w-6 text-blue-600 mt-1 mr-3 flex-shrink-0" />
											<div>
												<h3 className="font-medium text-gray-800">
													Contact Phone
												</h3>
												<p>{event.contact_person_phone_number}</p>
											</div>
										</div>
									)}
								</>
								{/* )} */}

								{/* Admin-only section to show creator details */}
								{userRole === Role.Admin &&
									event &&
									"created_by" in event &&
									event?.created_by && (
										<div className="mt-8 pt-6 border-t border-gray-200">
											<h3 className="text-xl font-semibold mb-4 text-gray-800">
												Event Creator Information
											</h3>

											<div className="space-y-4">
												<div className="flex items-start">
													<User className="h-6 w-6 text-blue-600 mt-1 mr-3 flex-shrink-0" />
													<div>
														<h4 className="font-medium text-gray-800">Name</h4>
														<p>
															{"created_by" in event && event?.created_by?.name
																? event?.created_by?.name
																: null}
														</p>
													</div>
												</div>

												<div className="flex items-start">
													<div className="h-6 w-6 text-blue-600 mt-1 mr-3 flex-shrink-0">
														<svg
															xmlns="http://www.w3.org/2000/svg"
															fill="none"
															viewBox="0 0 24 24"
															stroke="currentColor"
														>
															<path
																strokeLinecap="round"
																strokeLinejoin="round"
																strokeWidth={2}
																d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
															/>
														</svg>
													</div>
													<div>
														<h4 className="font-medium text-gray-800">Email</h4>
														<p>
															{"created_by" in event && event.created_by?.email}
														</p>
													</div>
												</div>

												{"created_by" in event && event.created_by.phone && (
													<div className="flex items-start">
														<Phone className="h-6 w-6 text-blue-600 mt-1 mr-3 flex-shrink-0" />
														<div>
															<h4 className="font-medium text-gray-800">
																Phone
															</h4>
															<p>{event.created_by.phone}</p>
														</div>
													</div>
												)}
											</div>
										</div>
									)}
							</div>
						</div>

						{/* Right Column: Booking & Actions */}
						<div>
							<div className="bg-gray-50 rounded-xl p-6 mb-6">
								<div className="flex items-center mb-4">
									<IndianRupeeIcon className="h-6 w-6 text-blue-600 mr-2" />
									<h3 className="text-2xl font-bold text-gray-800">
										{event?.booking_price && event?.booking_price > 0
											? `${event?.booking_price.toFixed(2)}`
											: "Free"}
									</h3>
								</div>

								{/* Show booking button only for regular users */}
								{/* {userRole === Role.User && ( */}
								<button
									onClick={onBookEvent}
									className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition font-medium"
								>
									Book Now
								</button>
								{/* )} */}

								{/* Show management buttons for event creators and admins */}
								{/* {userRole && */}
								{/* // (userRole === Role.Client || userRole === Role.Admin) && ( */}
								<div className="space-y-3 mt-3">
									<button
										onClick={onEditEvent}
										className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition font-medium"
									>
										Edit Event
									</button>

									<button
										onClick={onDeleteEvent}
										className="w-full border border-red-500 text-red-500 py-3 px-4 rounded-lg hover:bg-red-50 transition font-medium"
									>
										Delete Event
									</button>

									{/* {userRole && userRole === Role.Admin && ( */}
									<button className="w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-100 transition font-medium mt-2">
										View Bookings
									</button>
									{/* )} */}
								</div>
								{/* )} */}
							</div>

							{/* Share buttons */}
							<div className="bg-white border border-gray-200 rounded-xl p-6">
								<h3 className="font-medium text-gray-800 mb-4">
									Share This Event
								</h3>
								<div className="flex space-x-2">
									<button className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded">
										<svg
											className="h-5 w-5"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M18.77 7.46H14.5v-1.9c0-.9.6-1.1 1-1.1h3V.5h-4.33C10.24.5 9.5 3.44 9.5 5.32v2.15h-3v4h3v12h5v-12h3.85l.42-4z" />
										</svg>
									</button>
									<button className="bg-blue-400 hover:bg-blue-500 text-white p-2 rounded">
										<svg
											className="h-5 w-5"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
										</svg>
									</button>
									<button className="bg-red-500 hover:bg-red-600 text-white p-2 rounded">
										<svg
											className="h-5 w-5"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm4.5 17.3c-.35.35-.7.5-1.2.5-.5 0-.85-.15-1.2-.5L12 15.2l-2.1 2.1c-.35.35-.7.5-1.2.5-.5 0-.85-.15-1.2-.5-.35-.35-.5-.7-.5-1.2 0-.5.15-.85.5-1.2l2.1-2.1-2.1-2.1c-.35-.35-.5-.7-.5-1.2 0-.5.15-.85.5-1.2.35-.35.7-.5 1.2-.5.5 0 .85.15 1.2.5l2.1 2.1 2.1-2.1c.35-.35.7-.5 1.2-.5.5 0 .85.15 1.2.5.35.35.5.7.5 1.2 0 .5-.15.85-.5 1.2l-2.1 2.1 2.1 2.1c.35.35.5.7.5 1.2 0 .5-.15.85-.5 1.2z" />
										</svg>
									</button>
									<button className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded">
										<svg
											className="h-5 w-5"
											fill="currentColor"
											viewBox="0 0 24 24"
										>
											<path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
										</svg>
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default EventDetails;
