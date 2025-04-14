import {
	Calendar,
	Search,
	MapPin,
	ArrowRight,
	Music,
	Utensils,
	Ticket,
	Users,
	Briefcase,
	Palette,
	Star,
} from "lucide-react";
import { Button, Input } from "../components";

function HomePage() {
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
										<option value="">Select Category</option>
										<option value="music">Music</option>
										<option value="food">Food & Drink</option>
										<option value="concerts">Concerts</option>
										<option value="community">Community</option>
										<option value="business">Business</option>
										<option value="arts">Arts</option>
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

				{/* Categories */}
				<section className="py-16">
					<div className="container mx-auto px-4">
						<h2 className="text-3xl font-bold tracking-tight text-center mb-12">
							Browse by Category
						</h2>
						<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
							{categories.map((category) => (
								<a
									href="#"
									key={category.name}
									className="flex flex-col items-center p-4 rounded-lg border bg-white hover:bg-gray-100 transition-colors text-center"
								>
									<div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mb-3">
										{category.icon}
									</div>
									<h3 className="font-medium">{category.name}</h3>
									<p className="text-xs text-gray-500 mt-1">
										{category.count} events
									</p>
								</a>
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

				{/* Testimonials */}
				<section className="py-16">
					<div className="container mx-auto px-4">
						<h2 className="text-3xl font-bold tracking-tight text-center mb-12">
							What Our Users Say
						</h2>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
							{testimonials.map((testimonial, index) => (
								<div key={index} className="p-6 border rounded-xl bg-white">
									<div className="flex items-center mb-4">
										{[...Array(5)].map((_, i) => (
											<Star
												key={i}
												className="h-4 w-4 fill-current text-yellow-400"
											/>
										))}
									</div>
									<p className="mb-4 italic">"{testimonial.text}"</p>
									<div className="flex items-center">
										<div className="h-10 w-10 rounded-full bg-gray-200 mr-3 overflow-hidden">
											<img
												src={testimonial.avatar || "/placeholder.svg"}
												alt={testimonial.name}
												className="w-full h-full object-cover"
											/>
										</div>
										<div>
											<h4 className="font-medium">{testimonial.name}</h4>
											<p className="text-sm text-gray-500">
												{testimonial.role}
											</p>
										</div>
									</div>
								</div>
							))}
						</div>
					</div>
				</section>

				{/* Newsletter */}
				<section className="py-16 bg-blue-600 text-white">
					<div className="container mx-auto px-4">
						<div className="max-w-2xl mx-auto text-center">
							<h2 className="text-3xl font-bold tracking-tight mb-4">
								Stay Updated
							</h2>
							<p className="mb-6">
								Subscribe to our newsletter to get the latest updates on new
								events and exclusive offers.
							</p>
							<div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
								<Input
									type="email"
									placeholder="Enter your email"
									className="bg-white text-gray-800"
								/>
								<Button variant="secondary">Subscribe</Button>
							</div>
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

const categories = [
	{
		name: "Music",
		count: 254,
		icon: <Music className="h-6 w-6 text-blue-600" />,
	},
	{
		name: "Food & Drink",
		count: 198,
		icon: <Utensils className="h-6 w-6 text-blue-600" />,
	},
	{
		name: "Concerts",
		count: 176,
		icon: <Ticket className="h-6 w-6 text-blue-600" />,
	},
	{
		name: "Community",
		count: 142,
		icon: <Users className="h-6 w-6 text-blue-600" />,
	},
	{
		name: "Business",
		count: 121,
		icon: <Briefcase className="h-6 w-6 text-blue-600" />,
	},
	{
		name: "Arts",
		count: 87,
		icon: <Palette className="h-6 w-6 text-blue-600" />,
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

const testimonials = [
	{
		name: "Sarah Johnson",
		role: "Event Attendee",
		text: "EventHub made it so easy to find and book tickets for my favorite band. The process was smooth and I received my tickets instantly!",
		avatar: "/placeholder.svg?height=100&width=100",
	},
	{
		name: "Michael Chen",
		role: "Event Organizer",
		text: "As an event organizer, EventHub has been a game-changer. It's helped me reach a wider audience and streamline the ticketing process.",
		avatar: "/placeholder.svg?height=100&width=100",
	},
	{
		name: "Jessica Williams",
		role: "Regular User",
		text: "I use EventHub to discover new events in my city every weekend. The recommendations are always spot on and I've discovered so many cool experiences!",
		avatar: "/placeholder.svg?height=100&width=100",
	},
];

export default HomePage;
