import { create } from "zustand";
import { User } from "../data/siteConfig.ts";

type Store = {
	user: User | null;
	setUser: (user: User | null) => void;
};

const store = create<Store>((set) => ({
	user: null,
	setUser: (user) => set({ user }),
}));

export default store;
