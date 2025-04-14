import { create } from "zustand";
import { Client } from "../data/siteConfig.ts";

type Store = {
	client: Client | null;
	setClient: (client: Client | null) => void;

	isAuthenticated: boolean;
	setIsAuthenticated: (isAuthenticated: boolean) => void;
};

const store = create<Store>((set) => ({
	client: null,
	setClient: (client) => set({ client }),

	isAuthenticated: false,
	setIsAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
}));

export default store;
