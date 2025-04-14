import React, { useState } from "react";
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

const EventCreationForm: React.FC = () => {
	const [formData, setFormData] = useState<Event>({
		event_id: -1,
		title: "",
		description: "",
		location: "",
		start_time: new Date(),
		duration_in_minutes: 60,
		category: Category.Other,
		booking_price: 0,
	});

	const [errors, setErrors] = useState<{ [key: string]: string }>({});
	const [bannerPreview, setBannerPreview] = useState<string | null>(null);

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]:
				name === "start_time"
					? new Date(value)
					: name === "duration_in_minutes" || name === "booking_price"
					? Number(value)
					: value,
		}));
	};

	const validateForm = () => {
		const newErrors: { [key: string]: string } = {};

		if (!formData.title) newErrors.title = "Event title is required";
		if (formData.title.length < 3)
			newErrors.title = "Title must be at least 3 characters";

		if (!formData.description)
			newErrors.description = "Description is required";
		if (formData.description.length < 10)
			newErrors.description = "Description must be at least 10 characters";

		if (!formData.location) newErrors.location = "Location is required";

		if (!formData.start_time) newErrors.start_time = "Start time is required";

		if (formData.duration_in_minutes < 15)
			newErrors.duration_in_minutes = "Minimum duration is 15 minutes";

		if (!formData.category) newErrors.category = "Category is required";

		if (formData.booking_price < 0)
			newErrors.booking_price = "Price cannot be negative";

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (validateForm()) {
			console.log("Event Data:", formData);
			// Here you would typically send the data to your backend
		}
	};

	const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onloadend = () => {
				setBannerPreview(reader.result as string);
				setFormData((prev) => ({
					...prev,
					banner_pic: reader.result as string,
				}));
			};
			reader.readAsDataURL(file);
		} else {
			setBannerPreview(null);
			setFormData((prev) => ({
				...prev,
				banner_pic: undefined,
			}));
		}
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

			{/* Date and Time */}
			<div className="grid grid-cols-2 gap-4">
				<div>
					<label className="flex items-center mb-2 text-gray-700">
						<Calendar className="mr-2 h-5 w-5" /> Start Time
					</label>
					<input
						type="datetime-local"
						name="start_time"
						value={formData.start_time.toISOString().slice(0, 16)}
						onChange={handleChange}
						className="w-full border rounded-md px-3 py-2"
					/>
					{errors.start_time && (
						<p className="text-red-500 text-sm mt-1">{errors.start_time}</p>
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
