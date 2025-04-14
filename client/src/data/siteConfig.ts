export type User = {
	user_id: number;
	email: string;
	full_name: string;
	profile_pic?: string;
	auto_token?: string;
};

export type Client = {
	client_id: number;
	email: string;
	full_name: string;
	phone_number?: string;
	profile_pic?: string;
	organisation?: string;
	upi_id?: number;
	auto_token?: string;
};

export type Admin = {
	admin_id: number;
	email: string;
	full_name: string;
	profile_pic?: string;
	auto_token?: string;
};

export enum Category {
	Music = "music",
	Sports = "sports",
	Arts = "arts",
	Food = "food",
	Business = "business",
	Tech = "tech",
	Health = "health",
	Lifestyle = "lifestyle",
	Other = "other",
}

export type Event = {
	event_id: number;
	title: string;
	description: string;
	location: string;
	start_time: Date;
	duration_in_minutes: number;
	capacity?: number;
	category: Category;
	booking_price: number;
	banner_pic?: string;
	organisation?: string;
	creator_id?: number;
	contact_person_name?: string;
	contact_person_phone_number?: string;
};

export type SiteConfig = {
	title: string;
};

const siteConfig: SiteConfig = {
	title: "EventSphere",
};

export default siteConfig;
