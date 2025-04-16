import { create } from "zustand";

type Store = {
	role: string | null;
	setRole: (role: string | null) => void;
};

const store = create<Store>((set) => ({
	role: null,
	setRole: (role) => set({ role }),
}));

export default store;
