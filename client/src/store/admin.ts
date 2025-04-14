import { create } from "zustand";
import { Admin } from "../data/siteConfig.ts";

type Store = {
	admin: Admin | null;
	setUser: (admin: Admin | null) => void;
};

const store = create<Store>((set) => ({
	admin: null,
	setUser: (admin) => set({ admin }),
}));

export default store;
