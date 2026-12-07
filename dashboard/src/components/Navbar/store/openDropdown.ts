import { create } from "zustand";

type NavDropdownState = {
    opened: boolean;
    toggle: () => void;
    close: () => void;
    open: () => void;
};

const useNavDropdown = create<NavDropdownState>((set) => ({
    opened: false,
    toggle: () => set((state) => ({ opened: !state.opened })),
    close: () => set({ opened: false }),
    open: () => set({ opened: true }),
}));

export default useNavDropdown;
