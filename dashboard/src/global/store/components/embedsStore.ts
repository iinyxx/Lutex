import type { APIEmbed } from "discord-api-types/v10";
import { create } from "zustand";

interface ExtendedAPIEmbed extends APIEmbed {
    content?: string;
    id?: string;
}
interface Settings {
    label: string | null;
    channel: string | null;
}

interface EmbedsState {
    embed: ExtendedAPIEmbed;
    settings: Settings;
    updateEmbed: (updates: Partial<ExtendedAPIEmbed>) => void;
    updateSettings: (updates: Partial<Settings>) => void;
    resetSettings: () => void;
    resetEmbed: () => void;
}

const defaultEmbedData: ExtendedAPIEmbed = {
    title: "",
    footer: {
        text: "",
        icon_url: undefined,
    },
    author: {
        name: "",
        url: undefined,
        icon_url: undefined,
    },
    description: "",
    thumbnail: {
        url: "",
        height: undefined,
        width: undefined,
    },
    timestamp: undefined,
    url: undefined,
    color: undefined,
    fields: undefined,
    image: undefined,
};

const useEmbedStore = create<EmbedsState>((set) => ({
    embed: defaultEmbedData,
    settings: {
        label: null,
        channel: null,
    },
    updateEmbed: (updates) => {
        set((state) => {
            const updatedEmbed: ExtendedAPIEmbed = {
                ...state.embed,
                ...updates,
                footer: updates.footer
                    ? {
                          ...state.embed.footer,
                          ...updates.footer,
                          text:
                              updates.footer.text !== undefined
                                  ? updates.footer.text.slice(0, 2048)
                                  : state.embed.footer?.text || "",
                      }
                    : state.embed.footer,
                author: updates.author
                    ? {
                          ...state.embed.author,
                          ...updates.author,
                          name:
                              updates.author.name !== undefined
                                  ? updates.author.name.slice(0, 256)
                                  : state.embed.author?.name || "",
                          url:
                              updates.author.url !== undefined
                                  ? updates.author.url.slice(0, 2000)
                                  : state.embed.author?.url || "",
                      }
                    : state.embed.author,
                thumbnail: updates.thumbnail
                    ? {
                          ...state.embed.thumbnail,
                          url: updates.thumbnail.url ?? "", // Use empty string to remove
                      }
                    : state.embed.thumbnail,
                image: updates.image
                    ? {
                          ...state.embed.image,
                          url: updates.image.url ?? "", // Use empty string to remove
                      }
                    : state.embed.image,
                title:
                    updates.title !== undefined
                        ? updates.title.slice(0, 256)
                        : state.embed.title || "",
                description:
                    updates.description !== undefined
                        ? updates.description.slice(0, 4096)
                        : state.embed.description || "",
                url:
                    updates.url !== undefined
                        ? updates.url.slice(0, 2000)
                        : state.embed.url || "",
                fields: updates.fields
                    ? updates.fields.slice(0, 25).map((field, index) => ({
                          name:
                              field.name !== undefined
                                  ? field.name.slice(0, 256)
                                  : state.embed.fields?.[index]?.name || "",
                          value:
                              field.value !== undefined
                                  ? field.value.slice(0, 1024)
                                  : state.embed.fields?.[index]?.value || "",
                          inline:
                              field.inline !== undefined
                                  ? field.inline
                                  : state.embed.fields?.[index]?.inline ||
                                    false,
                      }))
                    : state.embed.fields,
                timestamp:
                    updates.timestamp !== undefined
                        ? updates.timestamp
                        : state.embed.timestamp,
                color:
                    updates.color !== undefined
                        ? updates.color
                        : state.embed.color,
            };

            return { embed: updatedEmbed };
        });
    },

    updateSettings: (updates) => {
        set((state) => ({
            settings: {
                ...state.settings,
                label: updates.label?.slice(0, 100) ?? state.settings.label,
                channel:
                    updates.channel?.slice(0, 100) ?? state.settings.channel,
            },
        }));
    },
    resetSettings: () => {
        set(() => ({
            settings: {
                label: null,
                channel: null,
            },
        }));
    },
    resetEmbed: () => {
        set(() => ({
            embed: defaultEmbedData,
        }));
    },
}));

export default useEmbedStore;
