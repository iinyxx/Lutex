import API from "@/axios/api";
import axios, { AxiosError } from "axios";
import { APIEmbed } from "discord-api-types/v10";
import { create } from "zustand";

// interface ErrorResponse {
//     ok: boolean;
//     errors: string;
// }

interface ExtendedAPIEmbed extends APIEmbed {
    label: string | null;
    id: string;
    content: string;
    channel: string;
}

interface GuildEmbedState {
    editorGuildId: string | null;
    initialEmbeds: ExtendedAPIEmbed[];
    embeds: ExtendedAPIEmbed[];
    status: "loading" | "loaded" | "error" | "forbidden";
    error: string | null;
    isSaving: boolean;
    setQueryEmbeds: (guildId: string, data: ExtendedAPIEmbed[]) => void;
    removeEmbedById: (embedId: string) => void;
    updateOrAddEmbed: (
        embedId: string,
        newEmbed: Partial<ExtendedAPIEmbed>,
    ) => void;
}

const useGuildEmbedStore = create<GuildEmbedState>((set, get) => {
    const setQueryEmbeds = (guildId: string, data: ExtendedAPIEmbed[]) => {
        const current = get();
        if (
            current.editorGuildId === guildId &&
            JSON.stringify(current.embeds) !==
                JSON.stringify(current.initialEmbeds)
        )
            return;
        const embeds = data ?? [];
        set({
            editorGuildId: guildId,
            embeds,
            initialEmbeds: embeds,
            isSaving:
                current.editorGuildId === guildId ? current.isSaving : false,
            status: "loaded",
            error: null,
        });
    };

    const updateOrAddEmbed = (
        embedId: string,
        newEmbed: Partial<ExtendedAPIEmbed>,
    ) => {
        const { embeds } = get();
        const index = embeds.findIndex((embed) => embed.id === embedId);

        if (index !== -1) {
            const updatedEmbeds = [...embeds];
            updatedEmbeds[index] = { ...updatedEmbeds[index], ...newEmbed };
            set({ embeds: updatedEmbeds });
        } else {
            newEmbed.id = embedId;
            newEmbed.label = newEmbed.label ?? embedId;
            newEmbed.content = newEmbed.content || "";
            newEmbed.channel = newEmbed.channel || "";
            const updatedEmbeds = [...embeds, newEmbed as ExtendedAPIEmbed];
            set({ embeds: updatedEmbeds });
        }
    };

    const removeEmbedById = (embedId: string) => {
        const { embeds } = get();
        const updatedEmbeds = embeds.filter((embed) => embed.id !== embedId);
        set({ embeds: updatedEmbeds });
    };

    return {
        editorGuildId: null,
        initialEmbeds: [],
        embeds: [],
        status: "loading",
        error: null,
        isSaving: false,
        setQueryEmbeds,
        removeEmbedById,
        updateOrAddEmbed,
    };
});

export default useGuildEmbedStore;
