import { create } from "zustand";
import { Client } from "../data/siteConfig.ts";

type Store = {
	client: Client | null;
	setClient: (client: Client | null) => void;
};

const store = create<Store>((set) => ({
	client: null,
	setClient: (client) => set({ client }),
}));

export default store;
