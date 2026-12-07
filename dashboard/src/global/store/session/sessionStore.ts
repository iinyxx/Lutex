import { UserSession } from "@interfaces/session/user";
import { create } from "zustand";
import axios from "axios";
import type { APIGuild } from "discord-api-types/v10";
import { currentUserResponseSchema } from "@lutex/contracts/session";
import API from "@/axios/api";

interface SessionState {
    user: UserSession | null;
    guilds: APIGuild[];
    status: "loading" | "authenticated" | "unauthenticated";
    error: string | null;
    isFetched: boolean;
    lastFetched: number | null;
    fetchSession: () => Promise<void>;
    fetchGuilds: () => Promise<void>;
    login: () => void;
    logout: () => Promise<boolean>;
}

interface GuildsResponseOps {
    guilds: APIGuild[];
    ok: boolean;
}

async function getGuilds(): Promise<GuildsResponseOps> {
    const response = await API.get(`/@me/guilds`);
    return response.data;
}

const useSessionStore = create<SessionState>((set, get) => {
    const fetchSession = async () => {
        const { isFetched, lastFetched } = get();
        const now = Date.now();

        if (isFetched && lastFetched && now - lastFetched < 5 * 60 * 1000)
            return;

        set({ status: "loading" });
        try {
            const response = await API.get(`/@me`);
            const sessionResponse = currentUserResponseSchema.parse(response.data);
            set({
                user: sessionResponse.user,
                status: sessionResponse.user
                    ? "authenticated"
                    : "unauthenticated",
                isFetched: true,
                lastFetched: now,
            });
        } catch (error) {
            set({
                error: axios.isAxiosError(error)
                    ? (error as Error).message
                    : "An error occurred",
                status: "unauthenticated",
                isFetched: true,
                lastFetched: now,
            });
        }
    };

    const fetchGuilds = async () => {
        // const { lastFetched } = get();
        const now = Date.now();

        // if (lastFetched && now - lastFetched < 5 * 60 * 1000) return;

        try {
            const guildsResponse = await getGuilds();
            if (guildsResponse.ok) {
                set({
                    guilds: guildsResponse.guilds,
                    error: null,
                    lastFetched: now,
                });
            } else {
                set({ error: "Failed to fetch guilds", lastFetched: now });
            }
        } catch (error) {
            set({
                error: axios.isAxiosError(error)
                    ? (error as Error).message
                    : "An error occurred",
                lastFetched: now,
            });
        }
    };

    const logout = async () => {
        try {
            const request = await API.post(`/logout`);
            if (request.status !== 200) return false;
            set({
                user: null,
                status: "unauthenticated",
                guilds: [],
                isFetched: false,
                lastFetched: null,
            });
            return true;
        } catch (error) {
            set({
                error: axios.isAxiosError(error)
                    ? (error as Error).message
                    : "An error occurred",
            });
            return false;
        }
    };

    setTimeout(() => {
        fetchSession();
        fetchGuilds();
    }, 0);

    return {
        user: null,
        guilds: [],
        status: "loading",
        error: null,
        isFetched: false,
        lastFetched: null,
        fetchSession,
        fetchGuilds,
        login: () => {
            const loginUrl = `${API.defaults.baseURL}/login`;
            window.location.href = loginUrl;
        },
        logout,
    };
});

export default useSessionStore;
