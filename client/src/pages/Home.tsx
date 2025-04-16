import {
	Calendar,
	Search,
	MapPin,
	ArrowRight,
	Music,
	Ticket,
} from "lucide-react";
import { Button, Input } from "../components";

function HomePage() {
	const categories = [
		"music",
		"sports",
		"arts",
		"food",
		"business",
		"tech",
		"health",
		"lifestyle",
		"other",
	];

	return (
		<div className="flex min-h-screen flex-col">
			<main className="flex-1">
				{/* Hero Section */}
				<section className="relative py-20 md:py-28 lg:py-36 overflow-hidden">
					<div className="absolute inset-0 z-0">
						<img
							src="/placeholder.svg?height=1080&width=1920"
							alt="Hero background"
							className="object-cover w-full h-full opacity-20"
						/>
						<div className="absolute inset-0 bg-gradient-to-r from-white to-white/60" />
					</div>
					<div className="container mx-auto px-4 relative z-10">
						<div className="max-w-3xl space-y-4">
							<h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
								Discover and Book Amazing Events Near You
							</h1>
							<p className="text-xl text-gray-600">
								Find and book tickets for concerts, workshops, conferences, and
								more. Create unforgettable memories with EventHub.
							</p>

							{/* Search Box */}
							<div className="mt-8 flex flex-col sm:flex-row gap-4 p-4 bg-white rounded-xl shadow-lg">
								<div className="flex-1 flex items-center gap-2 border rounded-md px-3 py-2 bg-white">
									<Search className="h-5 w-5 text-gray-500" />
									<Input
										type="text"
										placeholder="Search events..."
										className="border-0 p-0 focus:ring-0"
									/>
								</div>
								<div className="flex items-center gap-2 border rounded-md px-3 py-2 bg-white">
									<MapPin className="h-5 w-5 text-gray-500" />
									<select className="w-full border-0 focus:ring-0 bg-transparent">
										<option value="">Select Location</option>
										<option value="new-york">New York</option>
										<option value="san-francisco">San Francisco</option>
										<option value="los-angeles">Los Angeles</option>
										<option value="chicago">Chicago</option>
										<option value="seattle">Seattle</option>
									</select>
								</div>
								<div className="flex items-center gap-2 border rounded-md px-3 py-2 bg-white">
									<Music className="h-5 w-5 text-gray-500" />
									<select className="w-full border-0 focus:ring-0 bg-transparent">
										{categories.map((category) => (
											<option id={category} value={category}>
												{category}
											</option>
										))}
									</select>
								</div>
								<Button className="shrink-0">Find Events</Button>
							</div>
						</div>
					</div>
				</section>

				{/* Featured Events */}
				<section className="py-16 bg-gray-100">
					<div className="container mx-auto px-4">
						<div className="flex items-center justify-between mb-8">
							<h2 className="text-3xl font-bold tracking-tight">
								Featured Events
							</h2>
							<a
								href="#"
								className="flex items-center text-sm font-medium text-blue-600"
							>
								View all events
								<ArrowRight className="ml-1 h-4 w-4" />
							</a>
						</div>
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
							{featuredEvents.map((event) => (
								<div
									key={event.id}
									className="group rounded-xl overflow-hidden border bg-white shadow-sm transition-all hover:shadow-md"
								>
									<div className="aspect-video relative overflow-hidden">
										<img
											src={event.image || "/placeholder.svg"}
											alt={event.title}
											className="w-full h-full object-cover transition-transform group-hover:scale-105"
										/>
										<div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded">
											{event.category}
										</div>
									</div>
									<div className="p-5">
										<div className="flex items-center text-gray-500 text-sm mb-2">
											<Calendar className="mr-1 h-4 w-4" />
											{event.date}
											<MapPin className="ml-3 mr-1 h-4 w-4" />
											{event.location}
										</div>
										<h3 className="font-bold text-xl mb-2">{event.title}</h3>
										<p className="text-gray-500 text-sm mb-4">
											{event.description}
										</p>
										<div className="flex items-center justify-between">
											<span className="font-bold">{event.price}</span>
											<Button variant="outline" size="sm">
												Book Now
											</Button>
										</div>
									</div>
								</div>
							))}
						</div>
					</div>
				</section>

				{/* How It Works */}
				<section className="py-16 bg-gray-100">
					<div className="container mx-auto px-4">
						<h2 className="text-3xl font-bold tracking-tight text-center mb-4">
							How It Works
						</h2>
						<p className="text-gray-500 text-center max-w-2xl mx-auto mb-12">
							EventHub makes it easy to discover and book events you'll love.
							Here's how to get started.
						</p>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
							{steps.map((step, index) => (
								<div
									key={index}
									className="flex flex-col items-center text-center"
								>
									<div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
										{step.icon}
									</div>
									<h3 className="text-xl font-bold mb-2">{step.title}</h3>
									<p className="text-gray-500">{step.description}</p>
								</div>
							))}
						</div>
					</div>
				</section>
			</main>

			{/* Footer */}
		</div>
	);
}

// Sample data
const featuredEvents = [
	{
		id: 1,
		title: "Summer Music Festival 2025",
		description:
			"Join us for three days of amazing music performances from top artists around the world.",
		date: "Jun 15-17, 2025",
		location: "Central Park, NY",
		price: "$149",
		category: "Music",
		image: "/placeholder.svg?height=400&width=600",
	},
	{
		id: 2,
		title: "Tech Conference 2025",
		description:
			"The biggest tech conference of the year with speakers from leading tech companies.",
		date: "Aug 10-12, 2025",
		location: "Convention Center, SF",
		price: "$299",
		category: "Conference",
		image: "/placeholder.svg?height=400&width=600",
	},
	{
		id: 3,
		title: "Food & Wine Festival",
		description:
			"Taste exquisite dishes and wines from renowned chefs and wineries.",
		date: "Jul 22-23, 2025",
		location: "Waterfront Park, Seattle",
		price: "$75",
		category: "Food",
		image: "/placeholder.svg?height=400&width=600",
	},
];

const steps = [
	{
		title: "Find Events",
		description:
			"Search for events by category, location, or date. Filter results to find exactly what you're looking for.",
		icon: <Search className="h-8 w-8 text-blue-600" />,
	},
	{
		title: "Book Tickets",
		description:
			"Select your tickets and securely checkout in just a few clicks. Receive instant confirmation.",
		icon: <Ticket className="h-8 w-8 text-blue-600" />,
	},
	{
		title: "Enjoy the Experience",
		description:
			"Attend the event with your digital tickets. Share your experience and leave a review.",
		icon: <Calendar className="h-8 w-8 text-blue-600" />,
	},
];

export default HomePage;
