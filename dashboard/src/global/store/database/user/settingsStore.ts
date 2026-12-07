import { create } from "zustand";
import axios from "axios";
import API from "@axios/api";

axios.defaults.withCredentials = true;

interface UserSettings {
    levelup: boolean;
    private: boolean;
    xp: boolean;
}

interface SettingsState {
    userSettings: UserSettings | null;
    status: "loading" | "loaded" | "error";
    error: string | null;
    fetchSettings: () => Promise<void>;
    toggleSetting: (key: keyof UserSettings, value: boolean) => Promise<void>;
}

const useUserSettingsStore = create<SettingsState>((set) => {
    const fetchSettings = async () => {
        set({ status: "loading", error: null });
        try {
            const response = await API.get(`/@me/settings`);
            set({
                userSettings: response.data?.settings ?? {
                    levelup: false,
                    private: false,
                    xp: false,
                },
                status: "loaded",
            });
        } catch (error) {
            set({
                error: axios.isAxiosError(error)
                    ? (error as Error).message
                    : "An error occurred while fetching settings",
                status: "error",
            });
        }
    };

    const toggleSetting = async (key: keyof UserSettings, value: boolean) => {
        try {
            const response = await API.post(`/@me/settings`, { [key]: value });
            if (response.status === 200) {
                set((state) => ({
                    userSettings: {
                        ...(state.userSettings as UserSettings),
                        [key]: value,
                    },
                    status: "loaded",
                    error: null,
                }));
            }
        } catch (error) {
            set({
                error: axios.isAxiosError(error)
                    ? (error as Error).message
                    : "An error occurred while updating settings",
                status: "error",
            });
        }
    };

    setTimeout(() => {
        fetchSettings();
    }, 0);

    return {
        userSettings: null,
        status: "loading",
        error: null,
        isFetched: false,
        fetchSettings,
        toggleSetting,
    };
});

export default useUserSettingsStore;
