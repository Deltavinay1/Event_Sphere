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
	AlertCircle,
	IndianRupeeIcon,
} from "lucide-react";
import { useParams, useNavigate } from "react-router";
import apiClient from "../api";
import { Category } from "../data/siteConfig.ts";
import { Event as EventType } from "../data/siteConfig.ts";

interface Event {
	id: number;
	title: string;
	description: string;
	category: string;
	location: string;
	start_time: Date;
	duration_in_minutes: number;
	status: "approved" | "pending" | "rejected";
	booking_price: number;
	organisation?: string;
	submitted_by?: string;
	submission_date?: Date;
}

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
	status: "approved" | "rejected";
	created_by?: {
		id: string;
		name: string;
		email: string;
		phone?: string;
	};
}

const EventDetailsForClient: React.FC = () => {
	const { eventId } = useParams<{ eventId: string }>();
	const navigate = useNavigate();

	const [event, setEvent] = useState<EventDetails | EventType | null>(null);
	const [endTime, setEndTime] = useState<Date | null>(null);

	const handleStatusUpdate = async (newStatus: "approved" | "rejected") => {
		try {
			// Get current events from localStorage
			const savedEvents = localStorage.getItem("adminEvents");
			if (savedEvents) {
				const events = JSON.parse(savedEvents);
				const updatedEvents = events.map((e: Event) =>
					e.id === Number(eventId) ? { ...e, status: newStatus } : e
				);
				localStorage.setItem("adminEvents", JSON.stringify(updatedEvents));
			}
			navigate("/admin/EventManagementDashboard");
		} catch (error) {
			console.error("Error updating event status:", error);
		}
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

	useEffect(() => {
		const fetchEventDetails = async () => {
			try {
				const data = await apiClient.Event.getByID(Number(eventId));

				console.log("Event details:", data.status);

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

	// Get status badge color based on event status
	const getStatusBadgeColor = (status: string) => {
		switch (status) {
			case "approved":
				return "bg-green-100 text-green-800";
			case "rejected":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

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
							<div className="flex items-center space-x-3">
								<ChevronLeft className="h-6 w-6 text-gray-800 -mt-6" />
								<h2 className="text-2xl font-bold mb-6 text-gray-800">
									{event?.title}
								</h2>

								{/* Event Status */}
								{event?.status && (
									<div className="mb-4">
										<span
											className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeColor(
												event.status
											)}`}
										>
											<AlertCircle className="h-4 w-4 mr-1" />
											{event.status.charAt(0).toUpperCase() +
												event.status.slice(1)}
										</span>
									</div>
								)}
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
							</div>
						</div>

						{/* Right Column: Status Update Actions */}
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
								<div className="space-y-3">
									<button
										onClick={() => handleStatusUpdate("approved")}
										className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition font-medium"
									>
										Approve
									</button>

									<button
										onClick={() => handleStatusUpdate("rejected")}
										className="w-full bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition font-medium"
									>
										Reject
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

export default EventDetailsForClient;
