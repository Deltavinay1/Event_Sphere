import React, { useEffect, useState } from "react";
import {
	Calendar,
	MapPin,
	IndianRupee,
	Users,
	Image,
	Type,
	Phone,
} from "lucide-react";
import { Category, Event } from "../data/siteConfig";
import {
	APIProvider,
	Map,
	AdvancedMarker,
	Pin,
	InfoWindow,
} from "@vis.gl/react-google-maps";
import conf from "../config/config";
import { toast } from "sonner";
import { useAuth0 } from "@auth0/auth0-react";
import apiClient from "../api/index.ts";
// import { set } from "react-hook-form";

type Position = {
	lat: number;
	lng: number;
};

const EventCreationForm: React.FC = () => {
	// state and asetting function to store and change the current form data
	const [formData, setFormData] = useState<Event>({
		id: -1,
		title: "",
		description: "",
		location: "",
		event_time: new Date(),
		duration_in_minutes: 60,
		status: "draft",
		category: Category.Other,
		booking_price: 0,
	});

	// state and setting function to store and change the current chosen position in the map
	const [position, setPosition] = useState<Position>({
		lat: 53.54,
		lng: 10,
	});

	// state to check if client is authenticated or not
	const { isAuthenticated } = useAuth0();

	// state and seting function to store and change the current set of errors
	const [errors, setErrors] = useState<{ [key: string]: string }>({});

	// state and setting function to store and change the current banner file uploaded
	const [bannerPreview, setBannerPreview] = useState<string | null>(null);

	// change handler for form data
	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]:
				name === "event_time"
					? new Date(value)
					: name === "duration_in_minutes" || name === "booking_price"
					? Number(value)
					: value,
		}));
	};

	// function to validate form data
	const validateForm = () => {
		const newErrors: { [key: string]: string } = {};

		if (!formData.title) {
			const message = "Event title is required";
			newErrors.title = "Event title is required";
			toast.error(message);
		}
		if (formData.title.length < 3) {
			const message = "Title must be at least 3 characters";
			newErrors.title = message;
			toast.error(message);
		}

		if (!formData.description) {
			const message = "Description is required";
			newErrors.description = message;
			toast.error(message);
		}

		if (formData.description.length < 10) {
			const message = "Description must be at least 10 characters";
			newErrors.description = message;
			toast.error(message);
		}

		if (!formData.location) {
			const message = "Location is required";
			newErrors.location = message;
			toast.error(message);
		}

		if (!formData.event_time) {
			const message = "Start time is required";
			newErrors.event_time = message;
			toast.error(message);
		}

		if (formData.duration_in_minutes < 15) {
			const message = "Minimum duration is 15 minutes";
			newErrors.duration_in_minutes = message;
			toast.error(message);
		}

		if (!formData.category) {
			const message = "Category is required";
			newErrors.category = message;
			toast.error(message);
		}

		if (formData.booking_price < 0) {
			const message = "Price cannot be negative";
			newErrors.booking_price = message;
			toast.error(message);
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	// handler function for form submission
	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!isAuthenticated) {
			toast.error("Log in to create an event");
			setFormData((prev) => {
				return {
					...prev,
					title: "",
					description: "",
					location: "",
					event_time: new Date(),
					duration_in_minutes: 60,
					category: Category.Other,
					booking_price: 0,
					capacity: undefined,
					banner_pic: undefined,
					contact_person_name: undefined,
					contact_person_phone_number: undefined,
				};
			});

			setBannerPreview(null);
			return;
		}

		if (validateForm()) {
			const formDataToSend = new FormData();

			Object.entries(formData).forEach(([key, value]) => {
				// Special handling for Date objects
				if (key === "event_time" && value instanceof Date) {
					formDataToSend.append(key, value.toISOString());
				}
				// File objects should be appended directly
				else if (key === "banner_pic" && value instanceof File) {
					console.log("File: ", value);
					formDataToSend.append(key, value);
				}
				// All other fields
				else {
					formDataToSend.append(key, String(value));
				}
			});

			try {
				await apiClient.Event.create(formDataToSend);

				toast.success("Event created successfully!");

				setFormData({
					id: -1,
					title: "",
					description: "",
					location: "",
					banner_pic: undefined,
					event_time: new Date(),
					duration_in_minutes: 60,
					category: Category.Other,
					booking_price: 0,
				});

				setBannerPreview(null);
			} catch (error) {
				console.error("Error creating event: ", error);
				toast.error("Failed to create eent. Please try again.");
			}
			// Here you would typically send the data to your backend
		}
	};

	const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];

		if (!file) {
			setBannerPreview(null);
			setFormData((prev) => ({
				...prev,
				banner_pic: undefined,
			}));
			return;
		}

		setFormData((prev) => ({
			...prev,
			banner_pic: file,
		}));

		const reader = new FileReader();

		reader.onloadend = () => {
			setBannerPreview(reader.result as string);
		};

		reader.readAsDataURL(file);
	};

	return (
		<form
			onSubmit={handleSubmit}
			className="bg-white shadow-md rounded-xl p-8 space-y-6"
		>
			{/* Event Title */}
			<div>
				<label className="flex items-center mb-2 text-gray-700">
					<Type className="mr-2 h-5 w-5" /> Event Title
				</label>
				<input
					type="text"
					name="title"
					value={formData.title}
					onChange={handleChange}
					className="w-full border rounded-md px-3 py-2"
					placeholder="Enter event title"
				/>
				{errors.title && (
					<p className="text-red-500 text-sm mt-1">{errors.title}</p>
				)}
			</div>

			{/* Description */}
			<div>
				<label className="flex items-center mb-2 text-gray-700">
					<Type className="mr-2 h-5 w-5" /> Description
				</label>
				<textarea
					name="description"
					value={formData.description}
					onChange={handleChange}
					className="w-full border rounded-md px-3 py-2"
					placeholder="Describe your event"
					rows={4}
				/>
				{errors.description && (
					<p className="text-red-500 text-sm mt-1">{errors.description}</p>
				)}
			</div>

			{/* Location */}
			<div>
				<label className="flex items-center mb-2 text-gray-700">
					<MapPin className="mr-2 h-5 w-5" /> Location
				</label>
				<input
					type="text"
					name="location"
					value={formData.location}
					onChange={handleChange}
					className="w-full border rounded-md px-3 py-2"
					placeholder="Enter event location"
				/>
				{errors.location && (
					<p className="text-red-500 text-sm mt-1">{errors.location}</p>
				)}
			</div>

			{/* Map */}
			<div>
				<APIProvider apiKey={conf.googleMapsApiKey}>
					<div className="h-64 w-full shadow-md">
						<Map zoom={9} center={position}></Map>
					</div>
				</APIProvider>
			</div>

			{/* Date and Time */}
			<div className="grid grid-cols-2 gap-4">
				<div>
					<label className="flex items-center mb-2 text-gray-700">
						<Calendar className="mr-2 h-5 w-5" /> Start Time
					</label>
					<input
						type="datetime-local"
						name="event_time"
						value={formData.event_time.toISOString().slice(0, 16)}
						onChange={handleChange}
						className="w-full border rounded-md px-3 py-2"
					/>
					{errors.event_time && (
						<p className="text-red-500 text-sm mt-1">{errors.event_time}</p>
					)}
				</div>
				<div>
					<label className="flex items-center mb-2 text-gray-700">
						Duration (minutes)
					</label>
					<input
						type="number"
						name="duration_in_minutes"
						value={formData.duration_in_minutes}
						onChange={handleChange}
						className="w-full border rounded-md px-3 py-2"
						placeholder="Event duration"
					/>
					{errors.duration_in_minutes && (
						<p className="text-red-500 text-sm mt-1">
							{errors.duration_in_minutes}
						</p>
					)}
				</div>
			</div>

			{/* Category and Price */}
			<div className="grid grid-cols-2 gap-4">
				<div>
					<label className="flex items-center mb-2 text-gray-700">
						Category
					</label>
					<select
						name="category"
						value={formData.category}
						onChange={handleChange}
						className="w-full border rounded-md px-3 py-2"
					>
						{Object.values(Category).map((cat) => (
							<option key={cat} value={cat}>
								{cat}
							</option>
						))}
					</select>
					{errors.category && (
						<p className="text-red-500 text-sm mt-1">{errors.category}</p>
					)}
				</div>
				<div>
					<label className="flex items-center mb-2 text-gray-700">
						<IndianRupee className="mr-2 h-5 w-5" /> Booking Price
					</label>
					<input
						type="number"
						name="booking_price"
						value={formData.booking_price}
						onChange={handleChange}
						className="w-full border rounded-md px-3 py-2"
						placeholder="Event ticket price"
					/>
					{errors.booking_price && (
						<p className="text-red-500 text-sm mt-1">{errors.booking_price}</p>
					)}
				</div>
			</div>

			{/* Optional Fields */}
			<div className="grid grid-cols-2 gap-4">
				<div>
					<label className="flex items-center mb-2 text-gray-700">
						<Users className="mr-2 h-5 w-5" /> Capacity (Optional)
					</label>
					<input
						type="number"
						name="capacity"
						value={formData.capacity || ""}
						onChange={handleChange}
						className="w-full border rounded-md px-3 py-2"
						placeholder="Max attendees"
					/>
				</div>
				<div>
					<label className="flex items-center mb-2 text-gray-700">
						<Image className="mr-2 h-5 w-5" /> Banner Image
					</label>
					<input
						type="file"
						accept="image/*"
						onChange={handleBannerUpload}
						className="w-full border rounded-md px-3 py-2"
					/>
					{bannerPreview && (
						<img
							src={bannerPreview}
							alt="Banner Preview"
							className="mt-2 h-24 w-full object-cover rounded"
						/>
					)}
				</div>
			</div>

			{/* Contact Information */}
			<div className="grid grid-cols-2 gap-4">
				<div>
					<label className="flex items-center mb-2 text-gray-700">
						Contact Name
					</label>
					<input
						type="text"
						name="contact_person_name"
						value={formData.contact_person_name || ""}
						onChange={handleChange}
						className="w-full border rounded-md px-3 py-2"
						placeholder="Contact person name"
					/>
				</div>
				<div>
					<label className="flex items-center mb-2 text-gray-700">
						<Phone className="mr-2 h-5 w-5" /> Contact Phone
					</label>
					<input
						type="tel"
						name="contact_person_phone_number"
						value={formData.contact_person_phone_number || ""}
						onChange={handleChange}
						className="w-full border rounded-md px-3 py-2"
						placeholder="Contact phone number"
						pattern="[0-9]{10}"
					/>
				</div>
			</div>

			{/* Submit Button */}
			<div className="pt-4">
				<button
					type="submit"
					className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
				>
					Create Event
				</button>
			</div>
		</form>
	);
};

export default EventCreationForm;
