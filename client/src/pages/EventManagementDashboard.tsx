import React, { useState, useEffect } from "react";
import {
	Clock,
	Check,
	X,
	Calendar,
	Eye,
	Clock as PendingIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

// Type Definitions
interface Event {
	id: number;
	title: string;
	description: string;
	category: string;
	location: string;
	start_time: Date;
	duration_in_minutes: number;
	status: "approved" | "rejected" | "pending";
	booking_price: number;
	organisation?: string;
	submitted_by?: string;
	submission_date?: Date;
}

const AdminEventDashboard: React.FC = () => {
	const [activeTab, setActiveTab] = useState<
		"approved" | "rejected" | "pending"
	>("pending");
	const [events, setEvents] = useState<Event[]>([]);
	const navigate = useNavigate();

	// Initial events data
	const initialEvents: Event[] = [
		{
			id: 1,
			title: "Summer Music Festival 2025",
			description:
				"Join us for three days of amazing music performances from top artists around the world.",
			start_time: new Date("Jun 15-17, 2025"),
			duration_in_minutes: 30,
			location: "Central Park, NY",
			booking_price: 149,
			category: "Music",
			status: "approved",
			organisation: "Global Music Events",
			submitted_by: "John Doe",
			submission_date: new Date("Mar 20, 2025"),
		},
		{
			id: 2,
			title: "Tech Conference 2025",
			description:
				"The biggest tech conference of the year with speakers from leading tech companies.",
			start_time: new Date("Aug 10-12, 2025"),
			duration_in_minutes: 30,
			location: "Convention Center, SF",
			booking_price: 299,
			category: "Conference",
			status: "rejected",
			organisation: "Tech Innovators Inc.",
			submitted_by: "Jane Smith",
			submission_date: new Date("Feb 15, 2025"),
		},
		{
			id: 3,
			title: "Art Exhibition 2025",
			description:
				"A curated exhibition showcasing emerging artists from around the world.",
			start_time: new Date("Sep 5-7, 2025"),
			duration_in_minutes: 30,
			location: "Modern Art Museum, LA",
			booking_price: 79,
			category: "Art",
			status: "pending",
			organisation: "Creative Spaces Gallery",
			submitted_by: "Emily Wong",
			submission_date: new Date("Jan 10, 2025"),
		},
		{
			id: 4,
			title: "Food Festival 2025",
			description:
				"Experience culinary delights from around the world at our annual food festival.",
			start_time: new Date("Jul 20-22, 2025"),
			duration_in_minutes: 30,
			location: "Downtown Square, Chicago",
			booking_price: 99,
			category: "Food",
			status: "pending",
			organisation: "Foodie Events Co.",
			submitted_by: "Mike Johnson",
			submission_date: new Date("Mar 25, 2025"),
		},
	];

	useEffect(() => {
		// Load events from localStorage or initialize with default events
		const savedEvents = localStorage.getItem("adminEvents");
		if (savedEvents) {
			setEvents(JSON.parse(savedEvents));
		} else {
			setEvents(initialEvents);
			localStorage.setItem("adminEvents", JSON.stringify(initialEvents));
		}
	}, []);

	// Filter events based on active tab
	const filteredEvents = events.filter((event) => event.status === activeTab);

	const handleEventClick = (eventId: number) => {
		navigate(`/admin/event/${eventId}`);
	};

	return (
		<div className="min-h-screen bg-gray-50">
			<main className="container mx-auto px-4 py-12">
				<h1 className="text-3xl font-bold mb-8">Event Management Dashboard</h1>

				{/* Tabs */}
				<div className="flex mb-8 border-b">
					<button
						className={`px-4 py-2 flex items-center ${
							activeTab === "pending"
								? "border-b-2 border-blue-600 text-blue-600"
								: "text-gray-600"
						}`}
						onClick={() => setActiveTab("pending")}
					>
						<PendingIcon className="mr-2" /> Pending Events
					</button>
					<button
						className={`px-4 py-2 flex items-center ${
							activeTab === "approved"
								? "border-b-2 border-blue-600 text-blue-600"
								: "text-gray-600"
						}`}
						onClick={() => setActiveTab("approved")}
					>
						<Check className="mr-2" /> Approved Events
					</button>
					<button
						className={`px-4 py-2 flex items-center ${
							activeTab === "rejected"
								? "border-b-2 border-blue-600 text-blue-600"
								: "text-gray-600"
						}`}
						onClick={() => setActiveTab("rejected")}
					>
						<X className="mr-2" /> Rejected Events
					</button>
				</div>

				{/* Events Grid */}
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{filteredEvents.map((event) => (
						<div
							key={event.id}
							className="bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
							onClick={() => handleEventClick(event.id)}
						>
							<div className="p-5">
								<h2 className="text-xl font-bold mb-2">{event.title}</h2>
								<div className="text-sm text-gray-600 mb-2">
									Submitted by: {event.submitted_by}
								</div>
								<div className="text-sm text-gray-600 mb-2">
									Submission Date: {event.submission_date?.toLocaleDateString()}
								</div>
								<div className="flex items-center text-gray-600 text-sm mb-3">
									<Calendar className="mr-2" />
									{new String(event.start_time)}
								</div>
								<div className="text-gray-500 text-sm mb-4">
									{event.description}
								</div>
								<div className="flex justify-end">
									<button className="flex items-center px-3 py-2 border border-blue-500 text-blue-500 rounded hover:bg-blue-50">
										<Eye className="mr-2" /> View Details
									</button>
								</div>
							</div>
						</div>
					))}
				</div>
			</main>
		</div>
	);
};

export default AdminEventDashboard;
