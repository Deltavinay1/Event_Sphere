import React, { useState } from "react";
import {
	Calendar,
	MapPin,
	Filter,
	//   SlidersHorizontal,
	ChevronRight,
	ChevronLeft,
} from "lucide-react";
import { Button } from "../components";

// Type Definitions
interface Event {
	id: number;
	title: string;
	description: string;
	category: string;
	location: string;
	start_time: Date;
	duration_in_minutes: number;
	capacity?: number;
	booking_price: number;
	banner_pic?: string;
	organisation?: string;
	contact_person_name?: string;
	contact_person_phone_number?: string;
}

const EventSearchResults: React.FC = () => {
	// const [filters, setFilters] = useState({
	// 	category: "",
	// 	location: "",
	// 	priceRange: [0, 500],
	// 	dateRange: "",
	// });

	const [currentPage, setCurrentPage] = useState(1);
	const eventsPerPage = 6;

	// Sample events data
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
			banner_pic: "/placeholder.svg?height=400&width=600",
			organisation: "Global Music Events",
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
			banner_pic: "/placeholder.svg?height=400&width=600",
			organisation: "Tech Innovators Inc.",
		},
		// Add more sample events...
	];

	// Pagination Logic
	const indexOfLastEvent = currentPage * eventsPerPage;
	const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
	const currentEvents = events.slice(indexOfFirstEvent, indexOfLastEvent);

	const totalPages = Math.ceil(events.length / eventsPerPage);

	const handlePageChange = (pageNumber: number) => {
		setCurrentPage(pageNumber);
	};

	return (
		<div className="min-h-screen bg-gray-50">
			{/* Search Results Page */}
			<main className="container mx-auto px-4 py-12">
				<div className="flex items-center justify-between mb-8">
					<h1 className="text-3xl font-bold">Search Results</h1>
					<div className="flex items-center gap-4">
						<Button variant="outline" className="flex items-center">
							<Filter className="mr-2 h-4 w-4" /> Filters
						</Button>
						<div className="flex items-center gap-2">
							<span className="text-gray-600">Sort by:</span>
							<select className="border rounded-md px-2 py-1">
								<option>Relevance</option>
								<option>Price: Low to High</option>
								<option>Date</option>
								<option>Popularity</option>
							</select>
						</div>
					</div>
				</div>

				{/* Events Grid */}
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{currentEvents.map((event) => (
						<div
							key={event.id}
							className="bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow"
						>
							<div className="relative">
								<img
									src={event.banner_pic}
									alt={event.title}
									className="w-full h-48 object-cover rounded-t-xl"
								/>
								<div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded">
									{event.category}
								</div>
							</div>
							<div className="p-5">
								<div className="flex justify-between items-center mb-2">
									<span className="font-bold text-blue-600">
										{event.booking_price}
									</span>
								</div>
								<h2 className="text-xl font-bold mb-2">{event.title}</h2>
								<div className="flex items-center text-gray-600 text-sm mb-3">
									<Calendar className="mr-2 h-4 w-4" />
									{new String(event.start_time)}
								</div>
								<div className="flex items-center text-gray-600 text-sm mb-3">
									<MapPin className="mr-2 h-4 w-4" />
									{event.location}
								</div>
								<p className="text-gray-500 text-sm mb-4">
									{event.description}
								</p>
								<div className="flex justify-between items-center">
									<span className="text-sm text-gray-500">
										By {event.organisation}
									</span>
									<Button size="sm">Book Now</Button>
								</div>
							</div>
						</div>
					))}
				</div>

				{/* Pagination */}
				<div className="flex justify-center items-center mt-12 space-x-4">
					<Button
						variant="outline"
						disabled={currentPage === 1}
						onClick={() => handlePageChange(currentPage - 1)}
					>
						<ChevronLeft className="mr-2 h-4 w-4" /> Previous
					</Button>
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
					<Button
						variant="outline"
						disabled={currentPage === totalPages}
						onClick={() => handlePageChange(currentPage + 1)}
					>
						Next <ChevronRight className="ml-2 h-4 w-4" />
					</Button>
				</div>
			</main>

			{/* Footer */}
			<footer className="border-t py-12 bg-gray-50">
				<div className="container mx-auto px-4">
					<div className="text-center">
						<p className="text-sm text-gray-500">
							© {new Date().getFullYear()} EventHub. All rights reserved.
						</p>
					</div>
				</div>
			</footer>
		</div>
	);
};

export default EventSearchResults;
