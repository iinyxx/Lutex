import API from "@/axios/api";
import UnitsToMilliseconds from "@/functions/javascript/numbers/UnitToMillieseconds";
import axios, { AxiosError } from "axios";
import _ from "lodash";
import { create } from "zustand";

interface JoinSettings {
    accountAge: {
        enabled: boolean;
        date: string;
    };
    noUsers: number;
    time: number;
    action: "kick" | "ban" | "mute" | "timeout";
    actionDuration: string;
    disableWelcomer: boolean;
}

interface MessageSettings {
    accountAge: {
        enabled: boolean;
        date: string;
    };
    noMessage: number;
    time: number;
    action: "kick" | "ban" | "mute" | "timeout";
    actionDuration: string;
    lockChannel: {
        enabled: boolean;
        duration: string;
    };
}

interface MessageOptions {
    channel: string;
    start: string;
    end: string;
}

interface JoinSpam {
    settings: JoinSettings;
    message: MessageOptions;
    enabled: boolean;
}

interface MessageSpam {
    settings: MessageSettings;
    enabled: boolean;
    message: MessageOptions;
}

const defaultAntiRaidData = {
    joinSpam: {
        enabled: false,
        settings: {
            accountAge: {
                enabled: false,
                date: "3_mo",
            },
            noUsers: 100,
            time: 30,
            action: "kick",
            actionDuration: "3_d",
            disableWelcomer: false,
        },
        message: {
            channel: "",
            start: "",
            end: "",
        },
    },
    messageSpam: {
        enabled: false,
        settings: {
            accountAge: {
                enabled: false,
                date: "3_mo",
            },
            noMessage: 100,
            time: 30,
            action: "kick",
            actionDuration: "3_d",
            lockChannel: {
                enabled: false,
                duration: "20_m",
            },
        },
        message: {
            channel: "",
            start: "",
            end: "",
        },
    },
} as AntiRaidStore["antiRaid"];

export interface AntiRaidStore {
    editorGuildId: string | null;
    antiRaid: {
        joinSpam: JoinSpam;
        messageSpam: MessageSpam;
    };
    initialAntiRaid: {
        joinSpam: JoinSpam;
        messageSpam: MessageSpam;
    };
    status: "loading" | "loaded" | "error" | "forbidden";
    error: string | null;
    isSaving: boolean;
    setQueryAntiRaid: (
        guildId: string,
        data: AntiRaidStore["antiRaid"],
    ) => void;
    toggleSpamAccountAgeEnabled: (spamType: "joinSpam" | "messageSpam") => void;
    toggleSpamEnabled: (spamType: "joinSpam" | "messageSpam") => void;
    updateNoUsers: (
        spamType: "joinSpam" | "messageSpam",
        noUsers: number,
    ) => void;
    updateTime: (spamType: "joinSpam" | "messageSpam", time: number) => void;
    updateAction: (
        spamType: "joinSpam" | "messageSpam",
        action: "kick" | "ban" | "mute" | "timeout",
    ) => void;
    updateAccountAgeUnit: (
        spamType: "joinSpam" | "messageSpam",
        unitType: "s" | "m" | "h" | "d" | "mo",
    ) => void;
    updateAccountAgeNumber: (
        spamType: "joinSpam" | "messageSpam",
        value: string,
    ) => void;
    updateActionDurationUnit: (
        spamType: "joinSpam" | "messageSpam",
        unitType: "s" | "m" | "h" | "d" | "mo",
    ) => void;
    updateActionDurationNumber: (
        spamType: "joinSpam" | "messageSpam",
        value: string,
    ) => void;
    toggleDisableWelcomer: () => void;
    updateMessageChannel: (
        spamType: "joinSpam" | "messageSpam",
        channel: string,
    ) => void;
    updateMessageStart: (
        spamType: "joinSpam" | "messageSpam",
        start: string,
    ) => void;
    updateMessageEnd: (
        spamType: "joinSpam" | "messageSpam",
        end: string,
    ) => void;
    updateLockChannelUnit: (unitType: "s" | "m" | "h" | "d" | "mo") => void;
    updateLockChannelNumber: (value: string) => void;
    handleSave: () => void;
    toggleLockChannel: () => void;
    hasDataChanged: () => boolean;
    resetData: () => void;
}

const useAntiRaidStore = create<AntiRaidStore>((set, get) => {
    const setQueryAntiRaid = (
        guildId: string,
        data: AntiRaidStore["antiRaid"],
    ) => {
        const current = get();
        if (
            current.editorGuildId === guildId &&
            JSON.stringify(current.antiRaid) !==
                JSON.stringify(current.initialAntiRaid)
        )
            return;
        const antiRaid = {
            joinSpam: data?.joinSpam ?? defaultAntiRaidData.joinSpam,
            messageSpam: data?.messageSpam ?? defaultAntiRaidData.messageSpam,
        };
        set({
            editorGuildId: guildId,
            antiRaid,
            initialAntiRaid: antiRaid,
            isSaving:
                current.editorGuildId === guildId ? current.isSaving : false,
            status: "loaded",
            error: null,
        });
    };

    const toggleSpamAccountAgeEnabled = (
        spamType: "joinSpam" | "messageSpam",
    ) => {
        set((state) => {
            if (state.antiRaid[spamType]) {
                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            settings: {
                                ...state.antiRaid[spamType].settings,
                                accountAge: {
                                    ...state.antiRaid[spamType].settings
                                        .accountAge,
                                    enabled:
                                        !state.antiRaid[spamType].settings
                                            .accountAge.enabled,
                                },
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const toggleSpamEnabled = (spamType: "joinSpam" | "messageSpam") => {
        set((state) => {
            if (state.antiRaid[spamType]) {
                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            enabled: !state.antiRaid[spamType].enabled,
                        },
                    },
                };
            }
            return state;
        });
    };

    const updateNoUsers = (
        spamType: "joinSpam" | "messageSpam",
        value: number,
    ) => {
        set((state) => {
            if (state.antiRaid[spamType]) {
                const clampedValue = Math.max(1, Math.min(value, 1000));
                if (spamType === "joinSpam") {
                    return {
                        antiRaid: {
                            ...state.antiRaid,
                            joinSpam: {
                                ...state.antiRaid.joinSpam,
                                settings: {
                                    ...state.antiRaid.joinSpam.settings,
                                    noUsers: clampedValue,
                                },
                            },
                        },
                    };
                } else if (spamType === "messageSpam") {
                    return {
                        antiRaid: {
                            ...state.antiRaid,
                            messageSpam: {
                                ...state.antiRaid.messageSpam,
                                settings: {
                                    ...state.antiRaid.messageSpam.settings,
                                    noMessage: clampedValue,
                                },
                            },
                        },
                    };
                }
            }
            return state;
        });
    };

    const updateTime = (
        spamType: "joinSpam" | "messageSpam",
        value: number,
    ) => {
        set((state) => {
            if (state.antiRaid[spamType]) {
                const clampedValue = Math.max(1, Math.min(value, 60));
                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            settings: {
                                ...state.antiRaid[spamType].settings,
                                time: clampedValue,
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const updateAction = (
        spamType: "joinSpam" | "messageSpam",
        action: "kick" | "ban" | "mute" | "timeout",
    ) => {
        set((state) => {
            if (state.antiRaid[spamType]) {
                const currentAction = state.antiRaid[spamType].settings.action;
                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            settings: {
                                ...state.antiRaid[spamType].settings,
                                action: currentAction === action ? "" : action,
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const updateAccountAgeUnit = (
        spamType: "joinSpam" | "messageSpam",
        unitType: "s" | "m" | "h" | "d" | "mo",
    ) => {
        set((state) => {
            if (state.antiRaid[spamType]) {
                const parts: string[] =
                    state.antiRaid[spamType].settings.accountAge.date.split(
                        "_",
                    );
                if (parts.length > 1) {
                    parts[1] = unitType;
                }
                const updatedString = parts.join("_");

                const updatedMS = UnitsToMilliseconds(
                    parseFloat(updatedString.split("_")[0]),
                    unitType,
                );

                if (
                    updatedMS > UnitsToMilliseconds(12, "mo") ||
                    updatedMS < 1000
                )
                    return state;

                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            settings: {
                                ...state.antiRaid[spamType].settings,
                                accountAge: {
                                    ...state.antiRaid[spamType].settings
                                        .accountAge,
                                    date: updatedString,
                                },
                            },
                        },
                    },
                };
            }
            return state;
        });
    };
    const updateAccountAgeNumber = (
        spamType: "joinSpam" | "messageSpam",
        value: string,
    ) => {
        set((state) => {
            if (state.antiRaid[spamType]) {
                const parts: string[] =
                    state.antiRaid[spamType].settings.accountAge.date.split(
                        "_",
                    );
                if (parts.length > 1) {
                    parts[0] = value;
                }
                const updatedString = parts.join("_");

                const updatedMS = UnitsToMilliseconds(
                    parseFloat(updatedString.split("_")[0]),
                    updatedString.split("_")[1] as "mo" | "s" | "d" | "m",
                );

                if (
                    updatedMS > UnitsToMilliseconds(12, "mo") ||
                    updatedMS < 1000
                )
                    return state;

                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            settings: {
                                ...state.antiRaid[spamType].settings,
                                accountAge: {
                                    ...state.antiRaid[spamType].settings
                                        .accountAge,
                                    date: updatedString,
                                },
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const updateActionDurationUnit = (
        spamType: "joinSpam" | "messageSpam",
        unitType: "s" | "m" | "h" | "d" | "mo",
    ) => {
        set((state) => {
            if (state.antiRaid[spamType]) {
                const parts: string[] =
                    state.antiRaid[spamType].settings.actionDuration.split("_");
                if (parts.length > 1) {
                    parts[1] = unitType;
                }
                const updatedString = parts.join("_");

                const updatedMS = UnitsToMilliseconds(
                    parseFloat(updatedString.split("_")[0]),
                    unitType,
                );

                if (
                    updatedMS > UnitsToMilliseconds(1188, "mo") ||
                    updatedMS < 1000
                )
                    return state;

                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            settings: {
                                ...state.antiRaid[spamType].settings,
                                actionDuration: updatedString,
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const toggleDisableWelcomer = () => {
        set((state) => {
            return {
                antiRaid: {
                    ...state.antiRaid,
                    joinSpam: {
                        ...state.antiRaid.joinSpam,
                        settings: {
                            ...state.antiRaid.joinSpam.settings,
                            disableWelcomer:
                                !state.antiRaid.joinSpam.settings
                                    .disableWelcomer,
                        },
                    },
                },
            };
        });
    };

    const updateActionDurationNumber = (
        spamType: "joinSpam" | "messageSpam",
        value: string,
    ) => {
        set((state) => {
            if (state.antiRaid[spamType]) {
                const parts: string[] =
                    state.antiRaid[spamType].settings.actionDuration.split("_");
                if (parts.length > 1) {
                    parts[0] = value;
                }
                const updatedString = parts.join("_");

                const updatedMS = UnitsToMilliseconds(
                    parseFloat(updatedString.split("_")[0]),
                    updatedString.split("_")[1] as "mo" | "s" | "d" | "m",
                );

                if (
                    updatedMS > UnitsToMilliseconds(1188, "mo") ||
                    updatedMS < 1000
                )
                    return state;

                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            settings: {
                                ...state.antiRaid[spamType].settings,
                                actionDuration: updatedString,
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const updateMessageChannel = (
        spamType: "joinSpam" | "messageSpam",
        channel: string,
    ) => {
        set((state) => {
            if (state.antiRaid[spamType]) {
                const currentChannel = state.antiRaid[spamType].message.channel;
                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            message: {
                                ...state.antiRaid[spamType].message,
                                channel:
                                    currentChannel === channel ? "" : channel,
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const updateMessageStart = (
        spamType: "joinSpam" | "messageSpam",
        start: string,
    ) => {
        if (start.length > 2000) return;
        set((state) => {
            if (state.antiRaid[spamType]) {
                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            message: {
                                ...state.antiRaid[spamType].message,
                                start: start,
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const updateMessageEnd = (
        spamType: "joinSpam" | "messageSpam",
        end: string,
    ) => {
        if (end.length > 2000) return;
        set((state) => {
            if (state.antiRaid[spamType]) {
                return {
                    antiRaid: {
                        ...state.antiRaid,
                        [spamType]: {
                            ...state.antiRaid[spamType],
                            message: {
                                ...state.antiRaid[spamType].message,
                                end: end,
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const toggleLockChannel = () => {
        set((state) => {
            if (state.antiRaid.messageSpam) {
                return {
                    antiRaid: {
                        ...state.antiRaid,
                        messageSpam: {
                            ...state.antiRaid.messageSpam,
                            settings: {
                                ...state.antiRaid.messageSpam.settings,
                                lockChannel: {
                                    ...state.antiRaid.messageSpam.settings
                                        .lockChannel,
                                    enabled:
                                        !state.antiRaid.messageSpam.settings
                                            .lockChannel.enabled,
                                },
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const updateLockChannelUnit = (unitType: "s" | "m" | "h" | "d" | "mo") => {
        set((state) => {
            if (state.antiRaid.messageSpam) {
                const parts: string[] =
                    state.antiRaid.messageSpam.settings.lockChannel.duration.split(
                        "_",
                    );
                if (parts.length > 1) {
                    parts[1] = unitType;
                }
                const updatedString = parts.join("_");

                const updatedMS = UnitsToMilliseconds(
                    parseFloat(updatedString.split("_")[0]),
                    unitType,
                );

                if (updatedMS > UnitsToMilliseconds(1, "h") || updatedMS < 1000)
                    return state;

                return {
                    antiRaid: {
                        ...state.antiRaid,
                        messageSpam: {
                            ...state.antiRaid.messageSpam,
                            settings: {
                                ...state.antiRaid.messageSpam.settings,
                                lockChannel: {
                                    ...state.antiRaid.messageSpam.settings
                                        .lockChannel,
                                    duration: updatedString,
                                },
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const updateLockChannelNumber = (value: string) => {
        set((state) => {
            if (state.antiRaid.messageSpam) {
                const parts: string[] =
                    state.antiRaid.messageSpam.settings.lockChannel.duration.split(
                        "_",
                    );
                if (parts.length > 1) {
                    parts[0] = value;
                }
                const updatedString = parts.join("_");

                const updatedMS = UnitsToMilliseconds(
                    parseFloat(updatedString.split("_")[0]),
                    updatedString.split("_")[1] as "s" | "m" | "h" | "d" | "mo",
                );

                if (updatedMS > UnitsToMilliseconds(1, "h") || updatedMS < 1000)
                    return state;

                return {
                    antiRaid: {
                        ...state.antiRaid,
                        messageSpam: {
                            ...state.antiRaid.messageSpam,
                            settings: {
                                ...state.antiRaid.messageSpam.settings,
                                lockChannel: {
                                    ...state.antiRaid.messageSpam.settings
                                        .lockChannel,
                                    duration: updatedString,
                                },
                            },
                        },
                    },
                };
            }
            return state;
        });
    };

    const hasDataChanged = (): boolean => {
        const { antiRaid, initialAntiRaid } = get();
        return !_.isEqual(antiRaid, initialAntiRaid);
    };

    const resetData = () => {
        const { initialAntiRaid } = get();
        set({ antiRaid: _.cloneDeep(initialAntiRaid) });
    };

    const handleSave = async () => {
        set({ isSaving: true });
        const { antiRaid } = get();
        try {
            const guildId = get().editorGuildId;
            const guild = guildId ? { id: guildId } : null;
            if (!guild?.id) {
                return;
            }
            await API.patch(`/guild/${guild.id}/anti-raid`, {
                antiraid: antiRaid,
            });
            if (get().editorGuildId !== guild.id) return;
            set({ isSaving: false, initialAntiRaid: _.cloneDeep(antiRaid) });
        } catch {
            set({ isSaving: false });
        }
    };

    return {
        editorGuildId: null,
        antiRaid: defaultAntiRaidData,
        initialAntiRaid: defaultAntiRaidData,
        status: "loading",
        error: null,
        isSaving: false,
        setQueryAntiRaid,
        toggleSpamAccountAgeEnabled,
        toggleSpamEnabled,
        updateNoUsers,
        updateTime,
        updateAction,
        updateAccountAgeUnit,
        updateAccountAgeNumber,
        updateActionDurationUnit,
        updateActionDurationNumber,
        toggleDisableWelcomer,
        updateMessageChannel,
        updateMessageStart,
        updateMessageEnd,
        hasDataChanged,
        resetData,
        toggleLockChannel,
        updateLockChannelUnit,
        updateLockChannelNumber,
        handleSave,
    };
});

export default useAntiRaidStore;
