import React, { useState } from "react";
import {
	Clock,
	Check,
	X,
	Calendar,
	Eye,
	ChevronLeft,
	ChevronRight,
} from "lucide-react";

// Type Definitions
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

const AdminEventDashboard: React.FC = () => {
	const [activeTab, setActiveTab] = useState<
		"pending" | "approved" | "rejected"
	>("pending");
	const [currentPage, setCurrentPage] = useState(1);
	const eventsPerPage = 6;

	// Sample events data with status
	const events: Event[] = [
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
			status: "pending",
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
			status: "approved",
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
			status: "rejected",
			organisation: "Creative Spaces Gallery",
			submitted_by: "Emily Wong",
			submission_date: new Date("Jan 10, 2025"),
		},
	];

	// Filter events based on active tab
	const filteredEvents = events.filter((event) => event.status === activeTab);

	// Pagination Logic
	const indexOfLastEvent = currentPage * eventsPerPage;
	const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
	const currentEvents = filteredEvents.slice(
		indexOfFirstEvent,
		indexOfLastEvent
	);

	const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);

	const handlePageChange = (pageNumber: number) => {
		setCurrentPage(pageNumber);
	};

	const handleStatusChange = (
		event: Event,
		newStatus: "approved" | "rejected"
	) => {
		// In a real application, this would trigger an API call to update the event status
		const index = events.findIndex((e) => e.id === event.id);
		if (index !== -1) {
			events[index].status = newStatus;
		}
		// Refresh the current view
		setActiveTab(activeTab);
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
						<Clock className="mr-2" /> Pending Review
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
					{currentEvents.map((event) => (
						<div
							key={event.id}
							className="bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow"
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
								<div className="flex justify-between items-center">
									{activeTab === "pending" && (
										<>
											<button
												className="flex items-center px-3 py-2 border border-green-500 text-green-500 rounded hover:bg-green-50 mr-2"
												onClick={() => handleStatusChange(event, "approved")}
											>
												<Check className="mr-2" /> Approve
											</button>
											<button
												className="flex items-center px-3 py-2 border border-red-500 text-red-500 rounded hover:bg-red-50"
												onClick={() => handleStatusChange(event, "rejected")}
											>
												<X className="mr-2" /> Reject
											</button>
										</>
									)}
									{(activeTab === "approved" || activeTab === "rejected") && (
										<button className="flex items-center px-3 py-2 border border-blue-500 text-blue-500 rounded hover:bg-blue-50">
											<Eye className="mr-2" /> View Details
										</button>
									)}
								</div>
							</div>
						</div>
					))}
				</div>

				{/* Pagination */}
				<div className="flex justify-center items-center mt-12 space-x-4">
					<button
						className={`flex items-center px-4 py-2 border rounded ${
							currentPage === 1
								? "text-gray-300 cursor-not-allowed"
								: "hover:bg-gray-100"
						}`}
						disabled={currentPage === 1}
						onClick={() => handlePageChange(currentPage - 1)}
					>
						<ChevronLeft className="mr-2" /> Previous
					</button>
					<div className="flex space-x-2">
						{[...Array(totalPages)].map((_, index) => (
							<button
								key={index}
								onClick={() => handlePageChange(index + 1)}
								className={`h-10 w-10 rounded-full ${
									currentPage === index + 1
										? "bg-blue-600 text-white"
										: "bg-gray-200 text-gray-700"
								}`}
							>
								{index + 1}
							</button>
						))}
					</div>
					<button
						className={`flex items-center px-4 py-2 border rounded ${
							currentPage === totalPages
								? "text-gray-300 cursor-not-allowed"
								: "hover:bg-gray-100"
						}`}
						disabled={currentPage === totalPages}
						onClick={() => handlePageChange(currentPage + 1)}
					>
						Next <ChevronRight className="mr-2" />
					</button>
				</div>
			</main>
		</div>
	);
};

export default AdminEventDashboard;
