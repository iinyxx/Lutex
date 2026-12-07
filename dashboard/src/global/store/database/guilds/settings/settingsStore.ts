"use client";

import { create } from "zustand";
import axios, { AxiosError } from "axios";
import useNotificationsStore from "@store/ui/NotificationsStore";
import { useTranslations } from "next-intl";
import API from "@axios/api";

export interface PluginConfig {
    enabled: boolean;
    most_popular: boolean;
    popular: boolean;
}

interface SystemPlugins {
    welcomer: PluginConfig;
    autoroles: PluginConfig;
    selfroles: PluginConfig;
    auditlogs: PluginConfig;
    responder: PluginConfig;
    protection: PluginConfig;
    antiraid: PluginConfig;
    leveling: PluginConfig;
    automod: PluginConfig;
}

interface TicketsPlugins {
    tickets: PluginConfig;
}

interface GiveawaysPlugins {
    giveaways: PluginConfig;
}

interface InvitesPlugins {
    trackinvites: PluginConfig;
}

interface IntegrationsPlugins {
    youtube: PluginConfig;
    twitch: PluginConfig;
    instagram: PluginConfig;
    redit: PluginConfig;
    x: PluginConfig;
    facebook: PluginConfig;
}

interface GamesPlugins {
    games: PluginConfig;
}

export interface PluginsConfig {
    systemPlugins: SystemPlugins;
    ticketsPlugins: TicketsPlugins;
    giveawaysPlugins: GiveawaysPlugins;
    invitesPlugins: InvitesPlugins;
    integrationsPlugins: IntegrationsPlugins;
    gamesPlugins: GamesPlugins;
}

interface SettingsConfig {
    language: string;
    prefix: string;
}

interface SettingsState {
    editorGuildId: string | null;
    plugins: PluginsConfig | null;
    settings: SettingsConfig | null;
    initialPlugins: PluginsConfig | null;
    initialSettings: SettingsConfig | null;
    status: "loading" | "loaded" | "error" | "forbidden";
    error: string | null;
    setQuerySettings: (
        guildId: string,
        data: { plugins: PluginsConfig; settings: SettingsConfig },
    ) => void;
    isSaving: boolean;
    hasDataChanged: () => boolean;
    togglePlugin: (
        pluginCategory: keyof PluginsConfig,
        pluginKey: string,
        updateIninitial?: boolean,
    ) => void;
    togglePluginImmedietly: (
        pluginCategory: keyof PluginsConfig,
        pluginKey: string,
    ) => Promise<boolean>;
    resetData: () => void;
    saveSettings: (t: ReturnType<typeof useTranslations>) => void;
    changePrefix: (newPrefix: string) => void;
    changeLang: (newPrefix: string) => void;
}
function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
const useGuildSettingsStore = create<SettingsState>((set, get) => {
    const setQuerySettings = (
        guildId: string,
        data: { plugins: PluginsConfig; settings: SettingsConfig },
    ) => {
        const current = get();
        const changed =
            JSON.stringify(current.plugins) !==
                JSON.stringify(current.initialPlugins) ||
            JSON.stringify(current.settings) !==
                JSON.stringify(current.initialSettings);
        if (current.editorGuildId === guildId && changed) return;
        set({
            editorGuildId: guildId,
            plugins: data.plugins,
            initialPlugins: data.plugins,
            settings: data.settings,
            initialSettings: data.settings,
            isSaving:
                current.editorGuildId === guildId ? current.isSaving : false,
            status: "loaded",
            error: null,
        });
    };

    const hasDataChanged = () => {
        const { plugins, settings, initialPlugins, initialSettings } = get();
        return (
            JSON.stringify(plugins) !== JSON.stringify(initialPlugins) ||
            JSON.stringify(settings) !== JSON.stringify(initialSettings)
        );
    };

    const togglePlugin = (
        pluginCategory: keyof PluginsConfig,
        pluginKey: string,
        updateIninitial?: boolean,
    ) => {
        const { plugins, initialPlugins } = get();

        if (!plugins || !initialPlugins) {
            console.error("Plugins data is not available");
            return;
        }

        const pluginCategoryData = plugins[pluginCategory];
        const initialPluginCategoryData = initialPlugins[pluginCategory];
        if (
            !pluginCategoryData ||
            !(pluginKey in pluginCategoryData) ||
            !initialPluginCategoryData ||
            !(pluginKey in initialPluginCategoryData)
        ) {
            console.error("Plugin not found in the specified category");
            return;
        }

        const plugin = pluginCategoryData[
            pluginKey as keyof typeof pluginCategoryData
        ] as PluginConfig;

        const initialPlugin = initialPluginCategoryData[
            pluginKey as keyof typeof pluginCategoryData
        ] as PluginConfig;

        if (!plugin || !initialPlugin) {
            console.error("The specified plugin does not exist or is invalid.");
            return;
        }

        const updatedData = {
            ...plugins,
            [pluginCategory]: {
                ...pluginCategoryData,
                [pluginKey]: {
                    ...plugin,
                    enabled: !plugin.enabled,
                },
            },
        };

        const initialUpdatedData = {
            ...initialPlugins,
            [pluginCategory]: {
                ...initialPluginCategoryData,
                [pluginKey]: {
                    ...initialPlugin,
                    enabled: !initialPlugin.enabled,
                },
            },
        };

        set({
            plugins: updatedData,
            ...(updateIninitial ? { initialPlugins: initialUpdatedData } : {}),
        });
    };

    const togglePluginImmedietly = async (
        pluginCategory: keyof PluginsConfig,
        pluginKey: string,
    ): Promise<boolean> => {
        try {
            const guildId = get().editorGuildId;
            const guild = guildId ? { id: guildId } : null;
            if (!guild?.id) {
                return false;
            }

            const payload = {
                plugins: [pluginKey],
            };
            await API.patch(`/guild/${guild.id}/settings`, payload);
            if (get().editorGuildId !== guild.id) return false;
            togglePlugin(pluginCategory, pluginKey, true);
            return true;
        } catch {
            return false;
        }
    };

    const changePrefix = (newPrefix: string) => {
        const { settings } = get();

        if (!settings) {
            return;
        }

        set({
            settings: {
                ...settings,
                prefix: newPrefix,
                language: settings.language ?? "en",
            },
        });
    };

    const changeLang = (lang: string) => {
        const { settings } = get();

        if (!settings) {
            return;
        }

        set({
            settings: {
                ...settings,
                prefix: settings.prefix ?? "",
                language: lang ?? "en",
            },
        });
    };

    const resetData = () => {
        const { initialPlugins, initialSettings } = get();
        set({
            plugins: initialPlugins,
            settings: initialSettings,
        });
    };

    const saveSettings = async (t: ReturnType<typeof useTranslations>) => {
        const { plugins, settings, initialPlugins, initialSettings, isSaving } =
            get();
        if (isSaving) return;

        set({ isSaving: true });
        const { addNotifications } = useNotificationsStore.getState();

        try {
            const guildId = get().editorGuildId;
            const guild = guildId ? { id: guildId } : null;
            if (!guild?.id) {
                return;
            }

            const changedPlugins: string[] = Object.keys(plugins || {}).reduce<
                string[]
            >((acc, category) => {
                const categoryData = plugins?.[category as keyof PluginsConfig];
                const initialCategoryData =
                    initialPlugins?.[category as keyof PluginsConfig];

                if (categoryData && initialCategoryData) {
                    Object.keys(categoryData).forEach((key) => {
                        const plugin = categoryData[
                            key as keyof typeof categoryData
                        ] as PluginConfig;
                        const initialPlugin = initialCategoryData[
                            key as keyof typeof initialCategoryData
                        ] as PluginConfig;

                        if (plugin.enabled !== initialPlugin.enabled) {
                            acc.push(key); // Add changed plugin name to the array
                        }
                    });
                }

                return acc;
            }, []);

            const changedSettings: Partial<SettingsConfig> = {};
            if (settings && initialSettings) {
                (Object.keys(settings) as (keyof SettingsConfig)[]).forEach(
                    (key) => {
                        if (settings[key] !== initialSettings[key]) {
                            changedSettings[key] = settings[key];
                        }
                    },
                );
            }

            const payload: {
                plugins?: string[];
                settings?: Partial<SettingsConfig>;
            } = {};
            if (changedPlugins.length > 0) {
                payload.plugins = changedPlugins;
            }
            if (Object.keys(changedSettings).length > 0) {
                payload.settings = changedSettings;
            }

            if (Object.keys(payload).length === 0) {
                set({ isSaving: false });
                return;
            }

            const response = await API.patch(
                `/guild/${guild.id}/settings`,
                payload,
            );
            if (get().editorGuildId !== guild.id) return;

            if (response.status === 200) {
                addNotifications({
                    type: "success",
                    time: 3500,
                    message: t("success.message"),
                    title: t("success.title"),
                });

                set({
                    initialPlugins: plugins,
                    initialSettings: settings,
                });

                await sleep(400);
                set({
                    isSaving: false,
                });
            }
        } catch (error) {
            const axiosError = error as AxiosError;
            if (axiosError.status === 400) {
                addNotifications({
                    type: "failed",
                    time: 3500,
                    message: t("failed.bad_request.message"),
                    title: t("failed.bad_request.title"),
                });
            } else {
                addNotifications({
                    type: "failed",
                    time: 3500,
                    message: t("failed.internal.message"),
                    title: t("failed.internal.title"),
                });
            }
            set({ isSaving: false });
        }
    };

    return {
        editorGuildId: null,
        plugins: null,
        settings: null,
        initialPlugins: null,
        initialSettings: null,
        status: "loading",
        error: null,
        setQuerySettings,
        isSaving: false,
        hasDataChanged,
        togglePlugin,
        resetData,
        saveSettings,
        changePrefix,
        changeLang,
        togglePluginImmedietly,
    };
});

export default useGuildSettingsStore;
