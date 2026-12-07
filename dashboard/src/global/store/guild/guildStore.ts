import type { GuildSnapshot } from "@lutex/contracts/guild-snapshot";
import { create } from "zustand";

export type GuildRole = GuildSnapshot["roles"][number] & {
    icon?: string | null;
    unicode_emoji?: string | null;
    rawPosition?: number;
};
export type GuildChannel = Pick<GuildSnapshot["channels"][number], "id" | "type" | "name">;
export type DashboardGuild = Omit<GuildSnapshot, "roles" | "channels"> & {
    roles: GuildRole[];
    channels: GuildChannel[];
};

interface GuildState {
    guild: DashboardGuild | null;
    setFetchedGuild: (guild: DashboardGuild) => void;
    updateRole: (roles: GuildRole) => void;
    removeRole: (roleId: string) => void;
    updateChannel: (roles: GuildChannel) => void;
    removeChannel: (channelId: string) => void;
    updateClientPosition: (newPosition: number) => void;
}

const useGuildStore = create<GuildState>((set) => ({
    guild: null,
    setFetchedGuild: (guild) => set({ guild }),
    updateRole: (role) =>
        set((state) => {
            if (!state.guild || !state.guild.roles) return state;
            const existingRoleIndex = state.guild.roles.findIndex(
                (r) => r.id === role.id,
            );
            const updatedRoles =
                existingRoleIndex >= 0
                    ? state.guild.roles.map((r, index) =>
                          index === existingRoleIndex ? role : r,
                      )
                    : [...state.guild.roles, role];

            return {
                guild: {
                    ...state.guild,
                    roles: updatedRoles,
                },
            };
        }),

    removeRole: (roleId: string) =>
        set((state) => {
            if (!state.guild || !state.guild.roles) return state;
            const updatedRoles = state.guild?.roles?.filter(
                (role) => role.id !== roleId,
            );
            return {
                guild: {
                    ...state.guild,
                    roles: updatedRoles,
                },
            };
        }),

    updateChannel: (channel) =>
        set((state) => {
            if (!state.guild || !state.guild.channels) return state;
            const existingChannelIndex = state.guild.channels.findIndex(
                (r) => r.id === channel.id,
            );
            const updatedChannels =
                existingChannelIndex >= 0
                    ? state.guild.channels.map((r, index) =>
                          index === existingChannelIndex ? channel : r,
                      )
                    : [...state.guild.channels, channel];

            return {
                guild: {
                    ...state.guild,
                    channels: updatedChannels,
                },
            };
        }),

    removeChannel: (channelId: string) =>
        set((state) => {
            if (!state.guild || !state.guild.channels) return state;
            const updatedChannel = state.guild?.channels?.filter(
                (channel) => channel.id !== channelId,
            );
            return {
                guild: {
                    ...state.guild,
                    channels: updatedChannel,
                },
            };
        }),

    updateClientPosition: (newPosition: number) =>
        set((state) => ({
            guild: {
                ...state.guild!,
                clientPosition: newPosition,
                channels: state.guild?.channels ?? [],
            },
        })),
}));

export default useGuildStore;
