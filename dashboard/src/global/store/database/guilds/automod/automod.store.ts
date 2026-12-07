import { create } from "zustand";
// import { useTranslations } from "next-intl";
// import useNotificationsStore from "@/global/store/ui/NotificationsStore";
import API from "@axios/api";
import _ from "lodash";
import UnitsToMilliseconds from "@/functions/javascript/numbers/UnitToMillieseconds";

// interface ErrorResponse {
//     ok: boolean;
//     errors: string;
// }

interface ModConfigs {
    enabled: boolean;
    messageAction: {
        delete: boolean;
    };
    userAction: {
        warn: boolean;
        punishment: "ban" | "kick" | "timeout" | "mute";
        time: string;
    };
    targets: {
        channel: string[];
        roles: string[];
        rolesState: "enabled" | "disabled";
        channelsState: "enabled" | "disabled";
    };
}

export interface AutoModInterface {
    nsfw: ModConfigs & {
        level: 1 | 2 | 3 | 4 | 5;
    };
    spam: ModConfigs & {
        autocooldown: boolean;
        newcooldown: boolean;
        speed: "veryslow" | "slow" | "moderate" | "fast" | "veryfast";
    };
    badwords: ModConfigs & {
        words: string[];
    };
    duplicated_text: ModConfigs & {
        nomessages: number;
        time: number;
        minwords: number;
    };
    repeated_message: ModConfigs & {
        nomessages: number;
        time: number;
        minwords: number;
    };
    discord_invites: ModConfigs & {
        allowed: string[];
    };
    links: ModConfigs & {
        allowed: string[];
    };
    spammed_caps: ModConfigs & {
        percentage: number;
        minCharacters: number;
    };
    spammed_emoji: ModConfigs & {
        percentage: number;
        minCharacters: number;
    };
    mass_mention: ModConfigs & {
        nomentions: number;
        role_detection: boolean;
    };
    long_messages: ModConfigs & {
        characters: number;
    };
}

const defaultModConfigs: ModConfigs = {
    enabled: false,
    messageAction: {
        delete: false,
    },
    userAction: {
        warn: false,
        punishment: "mute",
        time: "3_d",
    },
    targets: {
        channel: [],
        roles: [],
        rolesState: "disabled",
        channelsState: "disabled",
    },
};

const defaultAutoModData: AutoModInterface = {
    nsfw: {
        ...defaultModConfigs,
        level: 1,
    },
    spam: {
        ...defaultModConfigs,
        autocooldown: false,
        newcooldown: false,
        speed: "moderate",
    },
    badwords: {
        ...defaultModConfigs,
        words: [],
    },
    duplicated_text: {
        ...defaultModConfigs,
        nomessages: 3,
        time: 10,
        minwords: 10,
    },
    repeated_message: {
        nomessages: 3,
        time: 10,
        minwords: 10,
        ...defaultModConfigs,
    },
    discord_invites: {
        allowed: [],
        ...defaultModConfigs,
    },
    links: {
        allowed: [],
        ...defaultModConfigs,
    },
    spammed_caps: {
        percentage: 50,
        minCharacters: 10,
        ...defaultModConfigs,
    },
    spammed_emoji: {
        percentage: 50,
        minCharacters: 10,
        ...defaultModConfigs,
    },
    mass_mention: {
        nomentions: 5,
        role_detection: false,
        ...defaultModConfigs,
    },
    long_messages: {
        characters: 2000,
        ...defaultModConfigs,
    },
};

interface AutoModState {
    editorGuildId: string | null;
    automod: AutoModInterface;
    initialAutomod: AutoModInterface;
    status: "loading" | "loaded" | "error" | "forbidden";
    error: string | null;
    isSaving: boolean;
    setQueryAutomod: (guildId: string, automod: AutoModInterface) => void;
    updateMessageActionDelete: (modType: keyof AutoModInterface) => void;
    updateUserActionWarn: (modType: keyof AutoModInterface) => void;
    updateUserActionPunishment: (
        modType: keyof AutoModInterface,
        punishment: "ban" | "kick" | "timeout" | "mute",
    ) => void;
    updateTargetsChannel: (
        modType: keyof AutoModInterface,
        channels: string,
    ) => void;
    updateTargetsRoles: (
        modType: keyof AutoModInterface,
        roles: string,
    ) => void;
    updateTargetsRolesState: (modType: keyof AutoModInterface) => void;
    updateTargetsChannelsState: (modType: keyof AutoModInterface) => void;
    toggleMod: (modType: keyof AutoModInterface) => void;
    toggleAutoCooldown: () => void;
    toggleNewCooldown: () => void;
    updateSpeed: (
        speed: "veryslow" | "slow" | "moderate" | "fast" | "veryfast",
    ) => void;
    updateNsfwLevel: (level: 1 | 2 | 3 | 4 | 5) => void;
    updateBadwords: (word: string) => void;
    updateNoMessages: (
        modType: "duplicated_text" | "repeated_message",
        nomessages: number,
    ) => void;
    updateTime: (
        modType: "duplicated_text" | "repeated_message",
        time: number,
    ) => void;
    updateMinWords: (
        modType: "duplicated_text" | "repeated_message",
        minwords: number,
    ) => void;
    addAllowedLink: (
        modType: "discord_invites" | "links",
        link: string,
    ) => void;
    updatePercentage: (
        modType: "spammed_caps" | "spammed_emoji",
        percentage: number,
    ) => void;
    updateMinCharacters: (
        modType: "spammed_caps" | "spammed_emoji",
        minCharacters: number,
    ) => void;
    updateNoMentions: (nomentions: number) => void;
    updateUserActionTimeUnit: (
        modType: keyof AutoModInterface,
        unitType: "s" | "m" | "h" | "d" | "mo",
    ) => void;
    updateUserActionTimeNumber: (
        modType: keyof AutoModInterface,
        value: string,
    ) => void;
    toggleRoleDetection: () => void;
    updateCharacters: (characters: number) => void;
    handleSave: () => void;
    resetData: () => void;
    hasDataChanged: () => boolean;
}

const useAutoModStore = create<AutoModState>((set, get) => {
    const setQueryAutomod = (guildId: string, automod: AutoModInterface) => {
        const current = get();
        const hasDraftChanges =
            JSON.stringify(current.automod) !==
            JSON.stringify(current.initialAutomod);
        if (current.editorGuildId === guildId && hasDraftChanges) return;

        const data = automod ?? defaultAutoModData;
        set({
            editorGuildId: guildId,
            automod: data,
            initialAutomod: data,
            isSaving:
                current.editorGuildId === guildId ? current.isSaving : false,
            status: "loaded",
            error: null,
        });
    };

    const updateMessageActionDelete = (modType: keyof AutoModInterface) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    messageAction: {
                        ...state.automod[modType].messageAction,
                        delete: !state.automod[modType].messageAction.delete,
                    },
                },
            },
        }));
    };

    const updateUserActionWarn = (modType: keyof AutoModInterface) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    userAction: {
                        ...state.automod[modType].userAction,
                        warn: !state.automod[modType].userAction.warn,
                    },
                },
            },
        }));
    };

    const updateUserActionPunishment = (
        modType: keyof AutoModInterface,
        punishment: "ban" | "kick" | "timeout" | "mute",
    ) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    userAction: {
                        ...state.automod[modType].userAction,
                        punishment,
                    },
                },
            },
        }));
    };

    const updateTargetsChannel = (
        modType: keyof AutoModInterface,
        channel: string,
    ) => {
        set((state) => {
            const currentChannels = state.automod[modType].targets.channel;
            const channelIndex = currentChannels.indexOf(channel);
            let updatedChannels;
            if (channelIndex === -1) {
                updatedChannels =
                    currentChannels.length < 50
                        ? [...currentChannels, channel]
                        : currentChannels;
            } else {
                updatedChannels = currentChannels.filter(
                    (ch) => ch !== channel,
                );
            }
            return {
                automod: {
                    ...state.automod,
                    [modType]: {
                        ...state.automod[modType],
                        targets: {
                            ...state.automod[modType].targets,
                            channel: updatedChannels,
                        },
                    },
                },
            };
        });
    };

    const updateTargetsRoles = (
        modType: keyof AutoModInterface,
        role: string,
    ) => {
        set((state) => {
            const currentRoles = state.automod[modType].targets.roles;
            const roleIndex = currentRoles.indexOf(role);
            let updatedRoles;
            if (roleIndex === -1) {
                updatedRoles =
                    currentRoles.length < 50
                        ? [...currentRoles, role]
                        : currentRoles;
            } else {
                updatedRoles = currentRoles.filter((r) => r !== role);
            }
            return {
                automod: {
                    ...state.automod,
                    [modType]: {
                        ...state.automod[modType],
                        targets: {
                            ...state.automod[modType].targets,
                            roles: updatedRoles,
                        },
                    },
                },
            };
        });
    };

    const updateTargetsRolesState = (modType: keyof AutoModInterface) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    targets: {
                        ...state.automod[modType].targets,
                        rolesState:
                            state.automod[modType].targets.rolesState ===
                            "enabled"
                                ? "disabled"
                                : "enabled",
                    },
                },
            },
        }));
    };

    const updateTargetsChannelsState = (modType: keyof AutoModInterface) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    targets: {
                        ...state.automod[modType].targets,
                        channelsState:
                            state.automod[modType].targets.channelsState ===
                            "enabled"
                                ? "disabled"
                                : "enabled",
                    },
                },
            },
        }));
    };

    const toggleMod = (modType: keyof AutoModInterface) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    enabled: !state.automod[modType].enabled,
                },
            },
        }));
    };

    const toggleAutoCooldown = () => {
        set((state) => ({
            automod: {
                ...state.automod,
                spam: {
                    ...state.automod.spam,
                    autocooldown: !state.automod.spam.autocooldown,
                },
            },
        }));
    };

    const toggleNewCooldown = () => {
        set((state) => ({
            automod: {
                ...state.automod,
                spam: {
                    ...state.automod.spam,
                    newcooldown: !state.automod.spam.newcooldown,
                },
            },
        }));
    };

    const updateSpeed = (
        speed: "veryslow" | "slow" | "moderate" | "fast" | "veryfast",
    ) => {
        set((state) => ({
            automod: {
                ...state.automod,
                spam: {
                    ...state.automod.spam,
                    speed,
                },
            },
        }));
    };

    const updateNsfwLevel = (level: 1 | 2 | 3 | 4 | 5) => {
        set((state) => ({
            automod: {
                ...state.automod,
                nsfw: {
                    ...state.automod.nsfw,
                    level,
                },
            },
        }));
    };

    const updateBadwords = (word: string) => {
        set((state) => {
            const words = [...state.automod.badwords.words];
            const wordIndex = words.indexOf(word);

            if (wordIndex !== -1) {
                words.splice(wordIndex, 1);
            } else if (words.length < 1000) {
                words.push(word);
            }

            return {
                automod: {
                    ...state.automod,
                    badwords: {
                        ...state.automod.badwords,
                        words,
                    },
                },
            };
        });
    };

    const updateNoMessages = (
        modType: "duplicated_text" | "repeated_message",
        nomessages: number,
    ) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    nomessages,
                },
            },
        }));
    };

    const updateTime = (
        modType: "duplicated_text" | "repeated_message",
        time: number,
    ) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    time,
                },
            },
        }));
    };

    const updateMinWords = (
        modType: "duplicated_text" | "repeated_message",
        minwords: number,
    ) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    minwords,
                },
            },
        }));
    };

    const addAllowedLink = (
        modType: "discord_invites" | "links",
        link: string,
    ) => {
        set((state) => {
            const allowedLinks = state.automod[modType].allowed;
            const linkIndex = allowedLinks.indexOf(link);

            let newAllowedLinks;
            if (linkIndex !== -1) {
                newAllowedLinks = allowedLinks.filter((l) => l !== link);
            } else if (allowedLinks.length < 300) {
                newAllowedLinks = [...allowedLinks, link];
            } else {
                newAllowedLinks = allowedLinks;
            }

            return {
                automod: {
                    ...state.automod,
                    [modType]: {
                        ...state.automod[modType],
                        allowed: newAllowedLinks,
                    },
                },
            };
        });
    };

    const updatePercentage = (
        modType: "spammed_caps" | "spammed_emoji",
        percentage: number,
    ) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    percentage: Math.min(Math.max(percentage, 0), 100),
                },
            },
        }));
    };

    const updateMinCharacters = (
        modType: "spammed_caps" | "spammed_emoji",
        minCharacters: number,
    ) => {
        set((state) => ({
            automod: {
                ...state.automod,
                [modType]: {
                    ...state.automod[modType],
                    minCharacters: Math.min(Math.max(minCharacters, 0), 4000),
                },
            },
        }));
    };

    const updateNoMentions = (nomentions: number) => {
        set((state) => ({
            automod: {
                ...state.automod,
                mass_mention: {
                    ...state.automod.mass_mention,
                    nomentions: Math.min(Math.max(nomentions, 1), 200),
                },
            },
        }));
    };

    const toggleRoleDetection = () => {
        set((state) => ({
            automod: {
                ...state.automod,
                mass_mention: {
                    ...state.automod.mass_mention,
                    role_detection: !state.automod.mass_mention.role_detection,
                },
            },
        }));
    };

    const updateCharacters = (characters: number) => {
        set((state) => ({
            automod: {
                ...state.automod,
                long_messages: {
                    ...state.automod.long_messages,
                    characters: Math.min(Math.max(characters, 100), 4000),
                },
            },
        }));
    };

    const updateUserActionTimeUnit = (
        modType: keyof AutoModInterface,
        unitType: "s" | "m" | "h" | "d" | "mo",
    ) => {
        set((state) => {
            const parts: string[] = state.automod[
                modType
            ].userAction?.time?.split("_") ?? ["3", "d"];
            if (parts.length > 1) {
                parts[1] = unitType;
            }
            const updatedString = parts.join("_");

            const updatedMS = UnitsToMilliseconds(
                parseFloat(updatedString.split("_")[0]),
                unitType,
            );

            if (updatedMS > UnitsToMilliseconds(12, "mo") || updatedMS < 1000)
                return state;

            return {
                automod: {
                    ...state.automod,
                    [modType]: {
                        ...state.automod[modType],
                        userAction: {
                            ...state.automod[modType].userAction,
                            time: updatedString,
                        },
                    },
                },
            };
        });
    };

    const updateUserActionTimeNumber = (
        modType: keyof AutoModInterface,
        value: string,
    ) => {
        set((state) => {
            const parts: string[] = state.automod[
                modType
            ].userAction?.time?.split("_") ?? ["3", "d"];
            if (parts.length > 1) {
                parts[0] = value;
            }

            const updatedString = parts.join("_");

            const updatedMS = UnitsToMilliseconds(
                parseFloat(updatedString.split("_")[0]),
                updatedString.split("_")[1] as "s" | "m" | "h" | "d" | "mo",
            );

            if (updatedMS > UnitsToMilliseconds(12, "mo") || updatedMS < 1000)
                return state;

            return {
                automod: {
                    ...state.automod,
                    [modType]: {
                        ...state.automod[modType],
                        userAction: {
                            ...state.automod[modType].userAction,
                            time: updatedString,
                        },
                    },
                },
            };
        });
    };

    const hasDataChanged = (): boolean => {
        const { automod, initialAutomod } = get();
        return JSON.stringify(automod) !== JSON.stringify(initialAutomod);
    };

    const resetData = () => {
        const { initialAutomod } = get();
        set({ automod: _.cloneDeep(initialAutomod) });
    };

    const handleSave = async () => {
        set({ isSaving: true });
        const { automod } = get();
        try {
            const guildId = get().editorGuildId;
            const guild = guildId ? { id: guildId } : null;
            if (!guild?.id) {
                return;
            }
            await API.patch(`/guild/${guild.id}/automod`, {
                automod: automod,
            });
            if (get().editorGuildId !== guild.id) return;
            set({ isSaving: false, initialAutomod: _.cloneDeep(automod) });
        } catch {
            set({ isSaving: false });
        }
    };

    return {
        editorGuildId: null,
        automod: defaultAutoModData,
        initialAutomod: defaultAutoModData,
        status: "loading",
        error: null,
        isSaving: false,
        setQueryAutomod,
        updateMessageActionDelete,
        updateUserActionWarn,
        updateUserActionPunishment,
        updateTargetsChannel,
        updateTargetsRoles,
        updateTargetsRolesState,
        updateTargetsChannelsState,
        hasDataChanged,
        resetData,
        toggleMod,
        toggleAutoCooldown,
        toggleNewCooldown,
        updateSpeed,
        updateNsfwLevel,
        updateBadwords,
        updateNoMessages,
        updateTime,
        updateMinWords,
        addAllowedLink,
        updatePercentage,
        updateMinCharacters,
        updateNoMentions,
        toggleRoleDetection,
        updateCharacters,
        handleSave,
        updateUserActionTimeUnit,
        updateUserActionTimeNumber,
    };
});

export default useAutoModStore;
