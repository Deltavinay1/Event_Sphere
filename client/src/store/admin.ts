import { create } from "zustand";
import { Admin } from "../data/siteConfig.ts";

type Store = {
	admin: Admin | null;
	setAdmin: (admin: Admin | null) => void;
};

const store = create<Store>((set) => ({
	admin: null,
	setAdmin: (admin) => set({ admin }),
}));

export default store;
