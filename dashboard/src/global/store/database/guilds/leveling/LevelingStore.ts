import { create } from "zustand";
import UnitsToMilliseconds from "@/functions/javascript/numbers/UnitToMillieseconds";
import axios, { AxiosError } from "axios";
import API from "@/axios/api";
import _ from "lodash";
import { useTranslations } from "next-intl";
import useNotificationsStore from "@/global/store/ui/NotificationsStore";

interface ErrorResponse {
    ok: boolean;
    errors: string;
}

interface RoleRate {
    role: string;
    rate: number;
}

interface LevelingConfig {
    reward: string;
    xp: number;
    RemoveOnHigherReward: boolean;
    dm: boolean;
    announce: boolean;
}

interface LevelingConfigInterface {
    enabled: boolean;
    settings: {
        channelsType: string;
        rolesType: string;
        roles: string[];
        channels: string[];
        autoReset: {
            enabled: boolean;
            time: string;
        };
    };
    rate: {
        global: number;
        roles: RoleRate[];
    };
    messages: {
        channel: string;
        message: string;
        dm: {
            enabled: boolean;
            message: string;
        };
    };
    levels: LevelingConfig[];
}

interface LevelingInterface {
    text: LevelingConfigInterface;
    voice: LevelingConfigInterface;
}

const defaultLevelingConfig: LevelingConfigInterface = {
    enabled: false,
    settings: {
        channelsType: "enabled",
        rolesType: "enabled",
        roles: [],
        channels: [],
        autoReset: {
            enabled: false,
            time: "3_d",
        },
    },
    rate: {
        global: 100,
        roles: [],
    },
    messages: {
        channel: "",
        message: "",
        dm: {
            enabled: false,
            message: "",
        },
    },
    levels: [],
};

const defaultLevelingData: LevelingInterface = {
    text: defaultLevelingConfig,
    voice: defaultLevelingConfig,
};

interface CommandsState {
    editorGuildId: string | null;
    leveling: LevelingInterface;
    initialLeveling: LevelingInterface;
    status: "loading" | "loaded" | "error" | "forbidden";
    error: string | null;
    isSaving: boolean;
    setQueryLeveling: (guildId: string, data: LevelingInterface) => void;
    toggleEnabled: (levelType: "text" | "voice") => void;
    updateChannelsType: (
        levelType: "text" | "voice",
        channelsType: string,
    ) => void;
    updateRolesType: (levelType: "text" | "voice", rolesType: string) => void;
    updateRoles: (levelType: "text" | "voice", role: string) => void;
    updateChannels: (levelType: "text" | "voice", channel: string) => void;
    toggleAutoResetEnabled: (levelType: "text" | "voice") => void;
    updateAutoResetUnit: (
        levelType: "text" | "voice",
        unitType: "s" | "m" | "h" | "d" | "mo",
    ) => void;
    updateAutoResetNumber: (levelType: "text" | "voice", value: string) => void;
    updateGlobalRate: (levelType: "text" | "voice", global: number) => void;
    updateRoleRate: (
        levelType: "text" | "voice",
        roleId: string,
        newRate: number,
    ) => void;
    addRoleRate: (
        levelType: "text" | "voice",
        roleId: string,
        newRate: number,
    ) => void;
    removeRoleRate: (levelType: "text" | "voice", roleId: string) => void;
    updateMessageChannel: (
        levelType: "text" | "voice",
        channel: string,
    ) => void;
    updateMessage: (levelType: "text" | "voice", message: string) => void;
    toggleDmEnabled: (levelType: "text" | "voice") => void;
    updateDmMessage: (levelType: "text" | "voice", message: string) => void;
    addLevels: (
        levelType: "text" | "voice",
        numberOfLevels: number,
        initialXp: number,
        percentageIncrease: number,
    ) => void;
    removeLevel: (levelType: "text" | "voice", levelIndex: number) => void;
    toggleRemoveOnHigherReward: (
        levelType: "text" | "voice",
        levelIndex: number,
    ) => void;
    toggleDm: (levelType: "text" | "voice", levelIndex: number) => void;
    toggleAnnounce: (levelType: "text" | "voice", levelIndex: number) => void;
    updateRewardRole: (
        levelType: "text" | "voice",
        levelIndex: number,
        role: string,
    ) => void;
    updateXp: (
        levelType: "text" | "voice",
        levelIndex: number,
        xp: number,
    ) => void;
    hasDataChanged: () => boolean;
    resetData: () => void;
    handleSaveData: (t: ReturnType<typeof useTranslations>) => void;
}

const useLevelingStore = create<CommandsState>((set, get) => {
    const setQueryLeveling = (guildId: string, data: LevelingInterface) => {
        const current = get();
        if (
            current.editorGuildId === guildId &&
            JSON.stringify(current.leveling) !==
                JSON.stringify(current.initialLeveling)
        )
            return;
        const leveling = data ?? defaultLevelingData;
        set({
            editorGuildId: guildId,
            leveling,
            initialLeveling: leveling,
            isSaving:
                current.editorGuildId === guildId ? current.isSaving : false,
            status: "loaded",
            error: null,
        });
    };

    const toggleEnabled = (levelType: "text" | "voice") => {
        set((state) => ({
            leveling: {
                ...state.leveling,
                [levelType]: {
                    ...state.leveling[levelType],
                    enabled: !state.leveling[levelType].enabled,
                },
            },
        }));
    };

    const updateChannelsType = (
        levelType: "text" | "voice",
        channelsType: string,
    ) => {
        set((state) => ({
            leveling: {
                ...state.leveling,
                [levelType]: {
                    ...state.leveling[levelType],
                    settings: {
                        ...state.leveling[levelType].settings,
                        channelsType,
                    },
                },
            },
        }));
    };

    const updateRolesType = (
        levelType: "text" | "voice",
        rolesType: string,
    ) => {
        set((state) => ({
            leveling: {
                ...state.leveling,
                [levelType]: {
                    ...state.leveling[levelType],
                    settings: {
                        ...state.leveling[levelType].settings,
                        rolesType,
                    },
                },
            },
        }));
    };

    const updateRoles = (levelType: "text" | "voice", role: string) => {
        set((state) => {
            const currentRoles = state.leveling[levelType].settings.roles;
            const roleIndex = currentRoles.indexOf(role);
            let updatedRoles;
            if (roleIndex > -1) {
                updatedRoles = currentRoles.filter((r) => r !== role);
            } else {
                updatedRoles = [...currentRoles, role];
            }
            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        settings: {
                            ...state.leveling[levelType].settings,
                            roles: updatedRoles,
                        },
                    },
                },
            };
        });
    };

    const updateChannels = (levelType: "text" | "voice", channel: string) => {
        set((state) => {
            const currentChannels = state.leveling[levelType].settings.channels;
            const channelIndex = currentChannels.indexOf(channel);
            let updatedChannels;
            if (channelIndex > -1) {
                updatedChannels = currentChannels.filter((c) => c !== channel);
            } else {
                updatedChannels = [...currentChannels, channel];
            }
            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        settings: {
                            ...state.leveling[levelType].settings,
                            channels: updatedChannels,
                        },
                    },
                },
            };
        });
    };

    const toggleAutoResetEnabled = (levelType: "text" | "voice") => {
        set((state) => ({
            leveling: {
                ...state.leveling,
                [levelType]: {
                    ...state.leveling[levelType],
                    settings: {
                        ...state.leveling[levelType].settings,
                        autoReset: {
                            ...state.leveling[levelType].settings.autoReset,
                            enabled:
                                !state.leveling[levelType].settings.autoReset
                                    .enabled,
                        },
                    },
                },
            },
        }));
    };

    const updateAutoResetUnit = (
        levelType: "text" | "voice",
        unitType: "s" | "m" | "h" | "d" | "mo",
    ) => {
        set((state) => {
            const parts: string[] =
                state.leveling[levelType].settings.autoReset.time.split("_");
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
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        settings: {
                            ...state.leveling[levelType].settings,
                            autoReset: {
                                ...state.leveling[levelType].settings.autoReset,
                                time: updatedString,
                            },
                        },
                    },
                },
            };
        });
    };

    const updateAutoResetNumber = (
        levelType: "text" | "voice",
        value: string,
    ) => {
        set((state) => {
            const parts: string[] =
                state.leveling[levelType].settings.autoReset.time.split("_");
            if (parts.length > 1) {
                parts[0] = value;
            }
            const updatedString = parts.join("_");

            const updatedMS = UnitsToMilliseconds(
                parseFloat(updatedString.split("_")[0]),
                updatedString.split("_")[1] as "mo" | "s" | "d" | "m",
            );

            if (updatedMS > UnitsToMilliseconds(12, "mo") || updatedMS < 1000)
                return state;

            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        settings: {
                            ...state.leveling[levelType].settings,
                            autoReset: {
                                ...state.leveling[levelType].settings.autoReset,
                                time: updatedString,
                            },
                        },
                    },
                },
            };
        });
    };

    const updateGlobalRate = (levelType: "text" | "voice", global: number) => {
        set((state) => ({
            leveling: {
                ...state.leveling,
                [levelType]: {
                    ...state.leveling[levelType],
                    rate: {
                        ...state.leveling[levelType].rate,
                        global,
                    },
                },
            },
        }));
    };

    const updateRoleRate = (
        levelType: "text" | "voice",
        roleId: string,
        newRate: number,
    ) => {
        set((state) => {
            const roleIndex = state.leveling[levelType].rate.roles.findIndex(
                (role) => role.role === roleId,
            );
            if (roleIndex === -1) {
                return {
                    leveling: {
                        ...state.leveling,
                        [levelType]: {
                            ...state.leveling[levelType],
                            rate: {
                                ...state.leveling[levelType].rate,
                                roles: [
                                    ...state.leveling[levelType].rate.roles,
                                    { role: roleId, rate: newRate },
                                ],
                            },
                        },
                    },
                };
            } else {
                const updatedRoles = state.leveling[levelType].rate.roles.map(
                    (role, index) =>
                        index === roleIndex ? { ...role, rate: newRate } : role,
                );
                return {
                    leveling: {
                        ...state.leveling,
                        [levelType]: {
                            ...state.leveling[levelType],
                            rate: {
                                ...state.leveling[levelType].rate,
                                roles: updatedRoles,
                            },
                        },
                    },
                };
            }
        });
    };

    const addRoleRate = (
        levelType: "text" | "voice",
        roleId: string,
        newRate: number,
    ) => {
        set((state) => {
            const roleIndex = state.leveling[levelType].rate.roles.findIndex(
                (role) => role.role === roleId,
            );
            if (roleIndex === -1) {
                return {
                    leveling: {
                        ...state.leveling,
                        [levelType]: {
                            ...state.leveling[levelType],
                            rate: {
                                ...state.leveling[levelType].rate,
                                roles: [
                                    ...state.leveling[levelType].rate.roles,
                                    { role: roleId, rate: newRate },
                                ],
                            },
                        },
                    },
                };
            } else {
                const updatedRoles = state.leveling[levelType].rate.roles.map(
                    (role, index) =>
                        index === roleIndex ? { ...role, rate: newRate } : role,
                );
                return {
                    leveling: {
                        ...state.leveling,
                        [levelType]: {
                            ...state.leveling[levelType],
                            rate: {
                                ...state.leveling[levelType].rate,
                                roles: updatedRoles,
                            },
                        },
                    },
                };
            }
        });
    };

    const removeRoleRate = (levelType: "text" | "voice", roleId: string) => {
        set((state) => {
            const updatedRoles = state.leveling[levelType].rate.roles.filter(
                (role) => role.role !== roleId,
            );
            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        rate: {
                            ...state.leveling[levelType].rate,
                            roles: updatedRoles,
                        },
                    },
                },
            };
        });
    };

    const updateMessageChannel = (
        levelType: "text" | "voice",
        channel: string,
    ) => {
        set((state) => {
            const currentChannel = state.leveling[levelType].messages.channel;
            const updatedChannel = currentChannel === channel ? "" : channel;
            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        messages: {
                            ...state.leveling[levelType].messages,
                            channel: updatedChannel,
                        },
                    },
                },
            };
        });
    };

    const updateMessage = (levelType: "text" | "voice", message: string) => {
        if (message.length > 2000) return;
        set((state) => ({
            leveling: {
                ...state.leveling,
                [levelType]: {
                    ...state.leveling[levelType],
                    messages: {
                        ...state.leveling[levelType].messages,
                        message,
                    },
                },
            },
        }));
    };

    const updateDmMessage = (levelType: "text" | "voice", message: string) => {
        if (message.length > 2000) return;
        set((state) => ({
            leveling: {
                ...state.leveling,
                [levelType]: {
                    ...state.leveling[levelType],
                    messages: {
                        ...state.leveling[levelType].messages,
                        dm: {
                            ...state.leveling[levelType].messages.dm,
                            message,
                        },
                    },
                },
            },
        }));
    };

    const toggleDmEnabled = (levelType: "text" | "voice") => {
        set((state) => ({
            leveling: {
                ...state.leveling,
                [levelType]: {
                    ...state.leveling[levelType],
                    messages: {
                        ...state.leveling[levelType].messages,
                        dm: {
                            ...state.leveling[levelType].messages.dm,
                            enabled:
                                !state.leveling[levelType].messages.dm.enabled,
                        },
                    },
                },
            },
        }));
    };

    const toggleRemoveOnHigherReward = (
        levelType: "text" | "voice",
        levelIndex: number,
    ) => {
        set((state) => {
            const updatedLevels = state.leveling[levelType].levels.map(
                (level, index) =>
                    index === levelIndex
                        ? {
                              ...level,
                              RemoveOnHigherReward: !level.RemoveOnHigherReward,
                          }
                        : level,
            );
            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        levels: updatedLevels,
                    },
                },
            };
        });
    };

    const toggleDm = (levelType: "text" | "voice", levelIndex: number) => {
        set((state) => {
            const updatedLevels = state.leveling[levelType].levels.map(
                (level, index) =>
                    index === levelIndex ? { ...level, dm: !level.dm } : level,
            );
            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        levels: updatedLevels,
                    },
                },
            };
        });
    };

    const toggleAnnounce = (
        levelType: "text" | "voice",
        levelIndex: number,
    ) => {
        set((state) => {
            const updatedLevels = state.leveling[levelType].levels.map(
                (level, index) =>
                    index === levelIndex
                        ? { ...level, announce: !level.announce }
                        : level,
            );
            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        levels: updatedLevels,
                    },
                },
            };
        });
    };

    const updateRewardRole = (
        levelType: "text" | "voice",
        levelIndex: number,
        role: string,
    ) => {
        set((state) => {
            const updatedLevels = state.leveling[levelType].levels.map(
                (level, index) =>
                    index === levelIndex
                        ? {
                              ...level,
                              reward: level.reward === role ? "" : role,
                          }
                        : level,
            );
            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        levels: updatedLevels,
                    },
                },
            };
        });
    };

    const updateXp = (
        levelType: "text" | "voice",
        levelIndex: number,
        xp: number,
    ) => {
        set((state) => {
            const updatedLevels = state.leveling[levelType].levels.map(
                (level, index) =>
                    index === levelIndex ? { ...level, xp } : level,
            );
            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        levels: updatedLevels,
                    },
                },
            };
        });
    };

    const addLevels = (
        levelType: "text" | "voice",
        numberOfLevels: number,
        initialXp: number,
        percentageIncrease: number,
    ) => {
        set((state) => {
            const levelsToAdd = numberOfLevels;

            const newLevels: LevelingConfig[] = Array.from(
                { length: levelsToAdd },
                (_, i) => {
                    const xp = Math.min(
                        Number.MAX_SAFE_INTEGER,
                        Math.floor(
                            initialXp *
                                Math.pow(1 + percentageIncrease / 100, i),
                        ),
                    );
                    return {
                        reward: ``,
                        xp,
                        RemoveOnHigherReward: false,
                        dm: false,
                        announce: false,
                    };
                },
            );

            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        levels: [
                            ...state.leveling[levelType].levels,
                            ...newLevels,
                        ],
                    },
                },
            };
        });
    };
    const removeLevel = (levelType: "text" | "voice", levelIndex: number) => {
        set((state) => {
            const updatedLevels = state.leveling[levelType].levels.filter(
                (_, index) => index !== levelIndex,
            );
            return {
                leveling: {
                    ...state.leveling,
                    [levelType]: {
                        ...state.leveling[levelType],
                        levels: updatedLevels,
                    },
                },
            };
        });
    };

    const hasDataChanged = (): boolean => {
        const { leveling, initialLeveling } = get();
        return !_.isEqual(leveling, initialLeveling);
    };

    const resetData = () => {
        const { initialLeveling } = get();
        set({ leveling: _.cloneDeep(initialLeveling) });
    };

    interface LevelingPayload {
        text?: object;
        voice?: object;
    }

    const handleSaveData = async (t: ReturnType<typeof useTranslations>) => {
        const guildId = get().editorGuildId;
        const guild = guildId ? { id: guildId } : null;
        if (!guild?.id) return;

        const { leveling, initialLeveling, isSaving } = get();
        if (isSaving) return;

        const { addNotifications } = useNotificationsStore.getState();
        set({ isSaving: true });

        try {
            const payload: LevelingPayload = {};

            const textChanged = !_.isEqual(leveling.text, initialLeveling.text);
            if (textChanged) payload.text = leveling.text;

            const voicetChanged = !_.isEqual(
                leveling.voice,
                initialLeveling.voice,
            );
            if (voicetChanged) payload.voice = leveling.voice;

            const response = await API.patch(
                `/guild/${guild.id}/leveling`,
                payload,
            );
            if (get().editorGuildId !== guild.id) return;

            if (response.status === 200) {
                addNotifications({
                    type: "success",
                    time: 3500,
                    message: t("success.saved.message"),
                    title: t("success.saved.title"),
                });
                set({ initialLeveling: leveling, isSaving: false });
            } else {
                throw new Error("Unknown response status");
            }
        } catch (error) {
            console.error("Error saving data:", error);
            set({ isSaving: false });

            const axiosError = error as AxiosError;
            const responseData = axiosError.response?.data as
                | ErrorResponse
                | undefined;

            const errorMessage = responseData ? responseData.errors : "";

            if (axiosError.status === 400) {
                let enM = "unknown";
                switch (errorMessage) {
                    case "levels can not exceed 200":
                        enM = "levels_exceed_200";
                        break;
                    case "roles/channels must be lower than 50":
                        enM = "roles_channels_limit";
                        break;
                    case "roles rate must be lower than 30":
                        enM = "roles_rate_limit";
                        break;
                    case "levels xp must be lower than 100k":
                        enM = "levels_xp_limit";
                        break;
                    case "messages must be lower than 2000 characters":
                        enM = "messages_length_limit";
                        break;
                    case "could not update leveling data":
                        enM = "update_leveling_failed";
                        break;
                }

                const titleToast = `failed.${enM}.title`;
                const messageToast = `failed.${enM}.message`;
                addNotifications({
                    type: "failed",
                    time: 3500,
                    message: t(messageToast),
                    title: t(titleToast),
                });
                set({ isSaving: false });
                return;
            }

            addNotifications({
                type: "failed",
                time: 3500,
                message: t("failed.unknown.message"),
                title: t("failed.unknown.title"),
            });
            set({ isSaving: false });
        }
    };

    return {
        editorGuildId: null,
        leveling: defaultLevelingData,
        initialLeveling: defaultLevelingData,
        status: "loading",
        error: null,
        isSaving: false,
        setQueryLeveling,
        toggleEnabled,
        updateChannelsType,
        updateRolesType,
        updateRoles,
        updateChannels,
        toggleAutoResetEnabled,
        updateAutoResetUnit,
        updateAutoResetNumber,
        updateGlobalRate,
        updateRoleRate,
        addRoleRate,
        removeRoleRate,
        updateMessageChannel,
        updateMessage,
        toggleDmEnabled,
        updateDmMessage,
        addLevels,
        toggleRemoveOnHigherReward,
        toggleDm,
        toggleAnnounce,
        updateRewardRole,
        updateXp,
        hasDataChanged,
        resetData,
        handleSaveData,
        removeLevel,
    };
});

export default useLevelingStore;
