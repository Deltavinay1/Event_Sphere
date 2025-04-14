import { create } from "zustand";
import { Event } from "../data/siteConfig.ts";

type Store = {
	featuredEvents: Array<Event> | null;
	setFeaturedEvents: (events: Array<Event> | null) => void;
};

const store = create<Store>((set) => ({
	featuredEvents: null,
	setFeaturedEvents: (events) => set({ featuredEvents: events }),
}));

export default store;
